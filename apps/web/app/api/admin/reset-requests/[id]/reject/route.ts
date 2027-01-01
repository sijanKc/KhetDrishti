import { NextResponse } from "next/server";
import { writeAudit } from "@/lib/audit-stub";
import { getActiveSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  entityIdSchema,
  extractFieldErrors,
  rejectResetRequestSchema,
} from "@/lib/validation";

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

  const parsedBody = rejectResetRequestSchema.safeParse(body);
  if (!parsedBody.success) {
    return NextResponse.json(
      {
        error: "Please check your note.",
        fieldErrors: extractFieldErrors(parsedBody.error),
      },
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
        userId: true,
        submittedPhone: true,
        status: true,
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

    const updated = await prisma.passwordResetRequest.updateMany({
      where: {
        id: requestId,
        status: "PENDING",
      },
      data: {
        status: "REJECTED",
        handledById: admin.id,
        handledAt: new Date(),
        adminNote: parsedBody.data.note || null,
      },
    });

    if (updated.count === 0) {
      return NextResponse.json(
        { error: "This request has already been handled." },
        { status: 409 }
      );
    }

    await writeAudit({
      action: "PASSWORD_RESET_REQUEST_REJECTED",
      actorId: admin.id,
      targetId: existing.userId ?? existing.id,
      meta: {
        requestId,
        phoneLast4: existing.submittedPhone.slice(-4),
      },
    });

    return NextResponse.json(
      { ok: true },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to reject this request right now." },
      { status: 500 }
    );
  }
}
