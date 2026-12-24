import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { writeAudit } from "@/lib/audit-stub";
import { getActiveSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { changePasswordSchema, extractFieldErrors } from "@/lib/validation";

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 5;

// In-memory rate limit store keyed by userId.
// Note: resets on server restart and is per-process.
const failedAttempts = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(userId: string, now: number): boolean {
  const entry = failedAttempts.get(userId);
  if (!entry) {
    return false;
  }
  if (now >= entry.resetAt) {
    failedAttempts.delete(userId);
    return false;
  }
  return entry.count >= MAX_FAILED_ATTEMPTS;
}

function recordFailure(userId: string, now: number): void {
  const existing = failedAttempts.get(userId);
  if (!existing || now >= existing.resetAt) {
    failedAttempts.set(userId, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
    return;
  }
  existing.count += 1;
}

export async function POST(request: Request) {
  const sessionUser = await getActiveSessionUser({
    allowMustChangePassword: true,
  });
  if (!sessionUser) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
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

  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check your password details.",
        fieldErrors: extractFieldErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  const now = Date.now();
  if (isRateLimited(sessionUser.id, now)) {
    return NextResponse.json(
      {
        error:
          "Too many failed password attempts. Please wait 15 minutes and try again.",
      },
      { status: 429 }
    );
  }

  try {
    const dbUser = await prisma.user.findUnique({
      where: { id: sessionUser.id },
      select: { passwordHash: true },
    });

    if (!dbUser) {
      return NextResponse.json({ error: "Please log in first." }, { status: 401 });
    }

    const matches = await bcrypt.compare(
      parsed.data.currentPassword,
      dbUser.passwordHash
    );

    if (!matches) {
      recordFailure(sessionUser.id, now);
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 400 }
      );
    }

    failedAttempts.delete(sessionUser.id);
    const nextHash = await bcrypt.hash(parsed.data.newPassword, 12);

    await prisma.user.update({
      where: { id: sessionUser.id },
      data: {
        passwordHash: nextHash,
        mustChangePassword: false,
      },
      select: { id: true },
    });
    await writeAudit({
      action: "user.password.changed",
      actorId: sessionUser.id,
      targetId: sessionUser.id,
    });

    return NextResponse.json({
      ok: true,
      redirectTo: sessionUser.role === "EXPERT"
        ? "/expert"
        : sessionUser.role === "ADMIN"
          ? "/admin"
          : "/dashboard",
    });
  } catch {
    return NextResponse.json(
      { error: "Could not change password right now." },
      { status: 500 }
    );
  }
}
