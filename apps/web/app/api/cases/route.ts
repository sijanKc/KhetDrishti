import { NextResponse } from "next/server";
import { writeAudit } from "@/lib/audit-stub";
import { getActiveSessionUser } from "@/lib/auth";
import { isValidCasePhoto, MAX_CASE_PHOTO_BYTES } from "@/lib/case-photo-validation";
import { priorityScore } from "@/lib/expert-queue";
import { MIN_CONFIDENCE, MIN_CROP_MATCH } from "@/lib/scan-rules";
import { prisma } from "@/lib/prisma";
import { deletePhoto, uploadCasePhoto } from "@/lib/storage";
import {
  createReviewCaseFormSchema,
  createScanSchema,
} from "@/lib/validation";

class CaseLimitReached extends Error {
  constructor(readonly limit: "open" | "daily") {
    super(limit);
  }
}

function isSerializationConflict(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2034"
  );
}

function startOfKathmanduDay(now: Date): Date {
  const offsetMinutes = 5 * 60 + 45;
  const kathmanduTime = new Date(now.getTime() + offsetMinutes * 60 * 1000);
  return new Date(
    Date.UTC(
      kathmanduTime.getUTCFullYear(),
      kathmanduTime.getUTCMonth(),
      kathmanduTime.getUTCDate()
    ) -
      offsetMinutes * 60 * 1000
  );
}

export async function POST(request: Request) {
  const user = await getActiveSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }
  if (user.role !== "FARMER") {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid case request." }, { status: 400 });
  }

  const entries = Array.from(formData.entries());
  const hasDuplicateFields = entries.some(
    ([key]) => formData.getAll(key).length !== 1
  );
  const parsedForm = createReviewCaseFormSchema.safeParse(
    Object.fromEntries(entries)
  );
  if (hasDuplicateFields || !parsedForm.success) {
    return NextResponse.json({ error: "Invalid case request." }, { status: 400 });
  }

  const file = parsedForm.data.file;
  if (file.size === 0 || file.size > MAX_CASE_PHOTO_BYTES) {
    return NextResponse.json({ error: "invalidPhoto" }, { status: 400 });
  }
  if (
    file.type !== "image/jpeg" &&
    file.type !== "image/png" &&
    file.type !== "image/webp"
  ) {
    return NextResponse.json({ error: "invalidPhoto" }, { status: 400 });
  }

  let top3Input: unknown;
  try {
    top3Input = JSON.parse(parsedForm.data.top3);
  } catch {
    return NextResponse.json({ error: "Invalid case request." }, { status: 400 });
  }
  const scan = createScanSchema.safeParse({
    crop: parsedForm.data.crop,
    cropMatch: parsedForm.data.cropMatch,
    results: top3Input,
  });
  if (!scan.success) {
    return NextResponse.json({ error: "Invalid case request." }, { status: 400 });
  }

  const sortedResults = [...scan.data.results].sort(
    (left, right) => right.confidence - left.confidence
  );
  const flaggedByGate =
    parsedForm.data.gateStatus === "not_leaf" ||
    parsedForm.data.gateStatus === "needs_expert" ||
    parsedForm.data.cropMismatch === "true";
  const top1 = sortedResults[0];
  if (
    !top1 ||
    (!flaggedByGate &&
      top1.confidence >= MIN_CONFIDENCE &&
      scan.data.cropMatch >= MIN_CROP_MATCH)
  ) {
    return NextResponse.json({ error: "caseNotUncertain" }, { status: 400 });
  }

  let photoBytes: Uint8Array;
  try {
    photoBytes = new Uint8Array(await file.arrayBuffer());
  } catch {
    return NextResponse.json({ error: "invalidPhoto" }, { status: 400 });
  }
  if (!isValidCasePhoto(photoBytes, file.type)) {
    return NextResponse.json({ error: "invalidPhoto" }, { status: 400 });
  }

  let photoPath: string;
  try {
    photoPath = await uploadCasePhoto(photoBytes, file.type);
  } catch {
    return NextResponse.json({ error: "photoStorageUnavailable" }, { status: 503 });
  }

  const now = new Date();
  const dayStart = startOfKathmanduDay(now);
  const tomorrow = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
  let reviewCase: { id: string };
  try {
    let attempt = 0;
    while (true) {
      try {
        reviewCase = await prisma.$transaction(
          async (transaction) => {
            const [openCount, dailyCount] = await Promise.all([
              transaction.reviewCase.count({
                where: {
                  farmerId: user.id,
                  status: { in: ["PENDING", "TAKEN"] },
                },
              }),
              transaction.reviewCase.count({
                where: {
                  farmerId: user.id,
                  createdAt: { gte: dayStart, lt: tomorrow },
                },
              }),
            ]);
            if (openCount >= 5) {
              throw new CaseLimitReached("open");
            }
            if (dailyCount >= 10) {
              throw new CaseLimitReached("daily");
            }

            return transaction.reviewCase.create({
              data: {
                farmerId: user.id,
                crop: scan.data.crop,
                modelTopCode: top1.code,
                modelConfidence: top1.confidence,
                cropMatch: scan.data.cropMatch,
                modelTop3: sortedResults,
                farmerNote: parsedForm.data.note || null,
                photoPath,
                priority: priorityScore(
                  {
                    modelConfidence: top1.confidence,
                    cropMatch: scan.data.cropMatch,
                    createdAt: now,
                  },
                  now
                ),
                createdAt: now,
              },
              select: { id: true },
            });
          },
          { isolationLevel: "Serializable" }
        );
        break;
      } catch (error) {
        if (!isSerializationConflict(error) || attempt >= 4) {
          throw error;
        }
        attempt += 1;
        await new Promise((resolve) => setTimeout(resolve, attempt * 25));
      }
    }
  } catch (error) {
    try {
      await deletePhoto(photoPath);
    } catch {
      return NextResponse.json(
        { error: "caseSaveCleanupFailed" },
        { status: 500 }
      );
    }
    if (error instanceof CaseLimitReached) {
      return NextResponse.json(
        { error: error.limit === "open" ? "caseOpenLimit" : "caseDailyLimit" },
        { status: 429 }
      );
    }
    return NextResponse.json({ error: "caseSaveFailed" }, { status: 500 });
  }

  await writeAudit({
    action: "CASE_CREATED",
    actorId: user.id,
    targetId: reviewCase.id,
    meta: { caseId: reviewCase.id },
  });

  return NextResponse.json({ id: reviewCase.id }, { status: 201 });
}
