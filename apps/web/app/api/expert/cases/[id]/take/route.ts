import { NextResponse } from "next/server";
import { writeAudit } from "@/lib/audit-stub";
import { getActiveSessionUser } from "@/lib/auth";
import { logTakeCaseServerError } from "@/lib/expert-errors";
import { hasValidEmptyBody } from "@/lib/empty-body";
import { requeueExpiredTakenCases } from "@/lib/expert-queue";
import { prisma } from "@/lib/prisma";
import { reviewCaseIdSchema } from "@/lib/validation";

function reject(
  code: string,
  message: string,
  status: number,
  reason: string
) {
  console.warn("[take-case]", { code, reason });
  return NextResponse.json({ code, message }, { status });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getActiveSessionUser();
    if (!user) {
      return reject(
        "AUTH_REQUIRED",
        "Please log in to take this case.",
        401,
        "No active session"
      );
    }
    if (user.role !== "EXPERT") {
      return reject(
        "EXPERT_ONLY",
        "Only an expert can take this case.",
        403,
        "Session user is not an expert"
      );
    }
    if (!(await hasValidEmptyBody(request))) {
      return reject(
        "INVALID_REQUEST",
        "The request body must be empty.",
        400,
        "Request body was not empty or valid"
      );
    }

    const parsedParams = reviewCaseIdSchema.safeParse(await context.params);
    if (!parsedParams.success) {
      return reject(
        "INVALID_CASE_ID",
        "The case ID is invalid.",
        404,
        "Route case ID failed validation"
      );
    }
    const { id } = parsedParams.data;

    await requeueExpiredTakenCases();
    const existing = await prisma.reviewCase.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) {
      return reject(
        "CASE_NOT_FOUND",
        "This case could not be found.",
        404,
        "No review case matched the requested ID"
      );
    }

    const takenAt = new Date();
    const updated = await prisma.reviewCase.updateMany({
      where: { id, status: "PENDING" },
      data: { status: "TAKEN", takenById: user.id, takenAt },
    });
    if (updated.count === 0) {
      return reject(
        "CASE_NOT_AVAILABLE",
        "This case is no longer available to take.",
        409,
        "Case status was not PENDING"
      );
    }

    await writeAudit({
      action: "CASE_TAKEN",
      actorId: user.id,
      targetId: id,
      meta: { caseId: id },
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    logTakeCaseServerError(error);
    return NextResponse.json(
      {
        code: "CASE_UPDATE_FAILED",
        message: "Could not update this case right now.",
      },
      { status: 500 }
    );
  }
}
