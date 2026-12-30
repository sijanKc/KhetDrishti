import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ExpertCaseView, type ExpertCaseViewData } from "@/components/expert/ExpertCaseView";
import { ExpertFrame } from "@/components/expert/ExpertFrame";
import { ExpertLoadingFallback } from "@/components/expert/ExpertLoadingFallback";
import { ExpertPageError } from "@/components/expert/ExpertPageError";
import { requireRoleUser } from "@/lib/auth";
import { logExpertServerError } from "@/lib/expert-errors";
import { requeueExpiredTakenCases } from "@/lib/expert-queue";
import { getFirstName, parseModelTop3 } from "@/lib/review-data";
import { prisma } from "@/lib/prisma";
import { createSignedUrl } from "@/lib/storage";
import { reviewCaseIdSchema } from "@/lib/validation";

async function ExpertCaseContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireRoleUser("EXPERT", "/expert/login");
  const parsedParams = reviewCaseIdSchema.safeParse(await params);
  if (!parsedParams.success) {
    notFound();
  }

  let row;
  let loadFailed = false;
  let pendingCount: number | null = null;
  try {
    await requeueExpiredTakenCases();
    [row, pendingCount] = await Promise.all([
      prisma.reviewCase.findFirst({
        where: {
          id: parsedParams.data.id,
          OR: [{ status: "PENDING" }, { takenById: user.id }],
        },
        select: {
          id: true,
          crop: true,
          modelTopCode: true,
          modelConfidence: true,
          modelTop3: true,
          farmerNote: true,
          photoPath: true,
          status: true,
          takenById: true,
          takenAt: true,
          expertLabel: true,
          expertAdvice: true,
          needMorePhotos: true,
          farmer: {
            select: {
              name: true,
              profile: { select: { province: true, district: true } },
            },
          },
        },
      }),
      prisma.reviewCase.count({ where: { status: "PENDING" } }),
    ]);
  } catch (error) {
    logExpertServerError("case-db", error);
    loadFailed = true;
  }
  if (loadFailed) {
    return (
      <ExpertFrame name={user.name} pendingCount={pendingCount}>
        <p role="alert" aria-live="polite" className="rounded-xl bg-red-50 p-4 font-medium text-crimson">
          <ExpertPageError page="caseLoadError" />
        </p>
      </ExpertFrame>
    );
  }
  if (!row) {
    notFound();
  }

  let photoUrl: string;
  try {
    photoUrl = await createSignedUrl(row.photoPath, 300);
  } catch (error) {
    logExpertServerError("case-photo-sign", error);
    loadFailed = true;
    photoUrl = "";
  }
  if (loadFailed || !photoUrl) {
    return (
      <ExpertFrame name={user.name} pendingCount={pendingCount}>
        <p role="alert" aria-live="polite" className="rounded-xl bg-red-50 p-4 font-medium text-crimson">
          <ExpertPageError page="caseLoadError" />
        </p>
      </ExpertFrame>
    );
  }

  const reviewCase: ExpertCaseViewData = {
    id: row.id,
    crop: row.crop,
    province: row.farmer.profile?.province ?? null,
    district: row.farmer.profile?.district ?? null,
    farmerFirstName: getFirstName(row.farmer.name),
    farmerNote: row.farmerNote,
    modelTopCode: row.modelTopCode,
    modelConfidence: row.modelConfidence,
    modelTop3: parseModelTop3(row.modelTop3),
    photoUrl,
    status: row.status,
    canTake: row.status === "PENDING",
    canAnswer: row.status === "TAKEN" && row.takenById === user.id,
    lockExpiresAt: row.takenAt
      ? new Date(row.takenAt.getTime() + 30 * 60 * 1000).toISOString()
      : null,
    expertLabel: row.expertLabel,
    expertAdvice: row.expertAdvice,
    needMorePhotos: row.needMorePhotos,
  };

  return (
    <ExpertFrame name={user.name} pendingCount={pendingCount}>
      <ExpertCaseView reviewCase={reviewCase} />
    </ExpertFrame>
  );
}

export default function ExpertCasePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<ExpertLoadingFallback />}>
      <ExpertCaseContent params={params} />
    </Suspense>
  );
}
