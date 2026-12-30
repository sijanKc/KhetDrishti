import { NextResponse } from "next/server";
import { writeAudit } from "@/lib/audit-stub";
import { getActiveSessionUser } from "@/lib/auth";
import { logExpertServerError } from "@/lib/expert-errors";
import { requeueExpiredTakenCases } from "@/lib/expert-queue";
import { prisma } from "@/lib/prisma";
import { answerReviewCaseSchema, reviewCaseIdSchema } from "@/lib/validation";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getActiveSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }
  if (user.role !== "EXPERT") {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }

  const parsedParams = reviewCaseIdSchema.safeParse(await context.params);
  if (!parsedParams.success) {
    return NextResponse.json({ error: "Case not found." }, { status: 404 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid answer." }, { status: 400 });
  }
  const parsedBody = answerReviewCaseSchema.safeParse(body);
  if (!parsedBody.success) {
    return NextResponse.json({ error: "Please check your answer." }, { status: 400 });
  }

  const { id } = parsedParams.data;
  try {
    await requeueExpiredTakenCases();
    const updated = await prisma.reviewCase.updateMany({
      where: { id, status: "TAKEN", takenById: user.id },
      data: {
        status: "ANSWERED",
        answeredAt: new Date(),
        expertLabel: parsedBody.data.label,
        expertAdvice: parsedBody.data.needMorePhotosReason
          ? `${parsedBody.data.advice}\n\n${parsedBody.data.needMorePhotosReason}`
          : parsedBody.data.advice,
        needMorePhotos: parsedBody.data.needMorePhotos,
      },
    });
    if (updated.count === 0) {
      const exists = await prisma.reviewCase.findUnique({
        where: { id },
        select: { id: true },
      });
      return exists
        ? NextResponse.json({ error: "caseNotTakenByYou" }, { status: 409 })
        : NextResponse.json({ error: "Case not found." }, { status: 404 });
    }

    await writeAudit({
      action: "CASE_ANSWERED",
      actorId: user.id,
      targetId: id,
      meta: { caseId: id },
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    logExpertServerError("answer-case-db", error);
    return NextResponse.json(
      { error: "caseUpdateFailed" },
      { status: 500 }
    );
  }
}
