import { NextResponse } from "next/server";
import { writeAudit } from "@/lib/audit-stub";
import { getActiveSessionUser } from "@/lib/auth";
import { logExpertServerError } from "@/lib/expert-errors";
import { hasValidEmptyBody } from "@/lib/empty-body";
import { requeueExpiredTakenCases } from "@/lib/expert-queue";
import { prisma } from "@/lib/prisma";
import { reviewCaseIdSchema } from "@/lib/validation";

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
  if (!(await hasValidEmptyBody(request))) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsedParams = reviewCaseIdSchema.safeParse(await context.params);
  if (!parsedParams.success) {
    return NextResponse.json({ error: "Case not found." }, { status: 404 });
  }

  const { id } = parsedParams.data;
  try {
    await requeueExpiredTakenCases();
    const updated = await prisma.reviewCase.updateMany({
      where: { id, status: "TAKEN", takenById: user.id },
      data: { status: "PENDING", takenById: null, takenAt: null },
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
      action: "CASE_RELEASED",
      actorId: user.id,
      targetId: id,
      meta: { caseId: id },
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    logExpertServerError("release-case-db", error);
    return NextResponse.json(
      { error: "caseUpdateFailed" },
      { status: 500 }
    );
  }
}
