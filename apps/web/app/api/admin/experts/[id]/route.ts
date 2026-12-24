import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { writeAudit } from "@/lib/audit-stub";
import { getActiveSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createTemporaryPassword } from "@/lib/temporary-password";
import { expertActionSchema, extractFieldErrors } from "@/lib/validation";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getActiveSessionUser();
  if (!admin) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }
  if (admin.role !== "ADMIN") {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const parsed = expertActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please choose a valid expert action.",
        fieldErrors: extractFieldErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  const parsedParams = await params;
  if (!parsedParams.id || parsedParams.id.length > 64) {
    return NextResponse.json({ error: "Expert not found." }, { status: 404 });
  }

  try {
    if (parsed.data.action === "resetPassword") {
      const temporaryPassword = createTemporaryPassword();
      const passwordHash = await bcrypt.hash(temporaryPassword, 12);
      const result = await prisma.user.updateMany({
        where: { id: parsedParams.id, role: "EXPERT" },
        data: { passwordHash, mustChangePassword: true },
      });
      if (result.count === 0) {
        return NextResponse.json({ error: "Expert not found." }, { status: 404 });
      }

      await writeAudit({
        action: "expert.password.reset",
        actorId: admin.id,
        targetId: parsedParams.id,
      });
      return NextResponse.json({ ok: true, temporaryPassword });
    }

    const isActive = parsed.data.action === "activate";
    const result = await prisma.user.updateMany({
      where: { id: parsedParams.id, role: "EXPERT" },
      data: { isActive },
    });
    if (result.count === 0) {
      return NextResponse.json({ error: "Expert not found." }, { status: 404 });
    }

    await writeAudit({
      action: isActive ? "expert.activated" : "expert.deactivated",
      actorId: admin.id,
      targetId: parsedParams.id,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to update the expert account right now." },
      { status: 500 }
    );
  }
}
