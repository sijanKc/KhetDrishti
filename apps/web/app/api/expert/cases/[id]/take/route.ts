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
    const existing = await prisma.reviewCase.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Case not found." }, { status: 404 });
    }

    const takenAt = new Date();
    const updated = await prisma.reviewCase.updateMany({
      where: { id, status: "PENDING" },
      data: { status: "TAKEN", takenById: user.id, takenAt },
    });
    if (updated.count === 0) {
      return NextResponse.json(
        { error: "anotherExpertAlreadyTookThisCase" },
        { status: 409 }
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
    logExpertServerError("take-case-db", error);
    return NextResponse.json(
      { error: "caseUpdateFailed" },
      { status: 500 }
    );
  }
}
