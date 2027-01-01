import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { writeAudit } from "@/lib/audit-stub";
import { getActiveSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createTemporaryPassword } from "@/lib/temporary-password";
import { emptyBodySchema, entityIdSchema } from "@/lib/validation";

class ResetRequestError extends Error {
  constructor(
    readonly status: number,
    readonly messageKey: string
  ) {
    super(messageKey);
  }
}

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

  const parsedBody = emptyBodySchema.safeParse(body);
  if (!parsedBody.success) {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const parsedParams = entityIdSchema.safeParse(await params);
  if (!parsedParams.success) {
    return NextResponse.json(
      { error: "Reset request not found." },
      { status: 404 }
    );
  }

  const requestId = parsedParams.data.id;

  try {
    const existing = await prisma.passwordResetRequest.findUnique({
      where: { id: requestId },
      select: {
        id: true,
        status: true,
        user: {
          select: {
            id: true,
            phone: true,
            role: true,
            isActive: true,
          },
        },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Reset request not found." },
        { status: 404 }
      );
    }
    if (existing.status !== "PENDING") {
      return NextResponse.json(
        { error: "This request has already been handled." },
        { status: 409 }
      );
    }

    const target = existing.user;
    if (
      !target ||
      !target.isActive ||
      (target.role !== "FARMER" && target.role !== "EXPERT")
    ) {
      return NextResponse.json(
        { error: "No active farmer or expert account matches this request." },
        { status: 400 }
      );
    }

    const temporaryPassword = createTemporaryPassword();
    const passwordHash = await bcrypt.hash(temporaryPassword, 12);
    const now = new Date();

    await prisma.$transaction(async (tx) => {
      const updatedRequest = await tx.passwordResetRequest.updateMany({
        where: {
          id: requestId,
          status: "PENDING",
        },
        data: {
          status: "DONE",
          handledById: admin.id,
          handledAt: now,
        },
      });
      if (updatedRequest.count === 0) {
        throw new ResetRequestError(
          409,
          "This request has already been handled."
        );
      }

      const updatedUser = await tx.user.updateMany({
        where: {
          id: target.id,
          role: { in: ["FARMER", "EXPERT"] },
          isActive: true,
        },
        data: {
          passwordHash,
          mustChangePassword: true,
        },
      });
      if (updatedUser.count === 0) {
        throw new ResetRequestError(
          400,
          "No active farmer or expert account matches this request."
        );
      }
    });

    await writeAudit({
      action: "PASSWORD_RESET_BY_REQUEST",
      actorId: admin.id,
      targetId: target.id,
      meta: {
        requestId,
        phoneLast4: target.phone.slice(-4),
        role: target.role,
      },
    });

    return NextResponse.json(
      { ok: true, temporaryPassword },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    if (error instanceof ResetRequestError) {
      return NextResponse.json(
        { error: error.messageKey },
        { status: error.status }
      );
    }
    return NextResponse.json(
      { error: "Unable to reset the password right now." },
      { status: 500 }
    );
  }
}
