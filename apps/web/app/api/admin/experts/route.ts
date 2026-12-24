import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { Prisma, Role } from "@/lib/generated/prisma/client";
import { writeAudit } from "@/lib/audit-stub";
import { getActiveSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createTemporaryPassword } from "@/lib/temporary-password";
import {
  createExpertSchema,
  extractFieldErrors,
} from "@/lib/validation";

export async function POST(request: Request) {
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

  const parsed = createExpertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check the expert details.",
        fieldErrors: extractFieldErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  const temporaryPassword = createTemporaryPassword();
  try {
    const passwordHash = await bcrypt.hash(temporaryPassword, 12);
    const expert = await prisma.user.create({
      data: {
        name: parsed.data.name,
        phone: parsed.data.phone,
        passwordHash,
        role: Role.EXPERT,
        isActive: true,
        mustChangePassword: true,
      },
      select: { id: true },
    });

    await writeAudit({
      action: "expert.created",
      actorId: admin.id,
      targetId: expert.id,
    });

    return NextResponse.json(
      { ok: true, temporaryPassword },
      { status: 201 }
    );
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          error: "Please check the expert details.",
          fieldErrors: { phone: "phoneTaken" },
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Unable to create the expert account right now." },
      { status: 500 }
    );
  }
}
