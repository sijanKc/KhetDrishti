import { NextResponse } from "next/server";
import { writeAudit } from "@/lib/audit-stub";
import { getActiveSessionUser } from "@/lib/auth";
import { hasValidEmptyBody } from "@/lib/empty-body";
import { prisma } from "@/lib/prisma";
import { deletePhoto } from "@/lib/storage";
import { reviewCaseIdSchema } from "@/lib/validation";

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getActiveSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }
  if (user.role !== "FARMER") {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }
  if (!(await hasValidEmptyBody(request))) {
    return NextResponse.json({ error: "Invalid case request." }, { status: 400 });
  }

  const parsedParams = reviewCaseIdSchema.safeParse(await context.params);
  if (!parsedParams.success) {
    return NextResponse.json({ error: "Case not found." }, { status: 404 });
  }
  const { id } = parsedParams.data;

  try {
    const reviewCase = await prisma.reviewCase.findFirst({
      where: { id, farmerId: user.id },
      select: { id: true, photoPath: true },
    });
    if (!reviewCase) {
      return NextResponse.json({ error: "Case not found." }, { status: 404 });
    }

    await deletePhoto(reviewCase.photoPath);
    const deleted = await prisma.reviewCase.deleteMany({
      where: { id, farmerId: user.id },
    });
    if (deleted.count === 0) {
      return NextResponse.json({ error: "Case not found." }, { status: 404 });
    }

    await writeAudit({
      action: "CASE_DELETED",
      actorId: user.id,
      targetId: id,
      meta: { caseId: id },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "caseDeleteFailed" },
      { status: 500 }
    );
  }
}
