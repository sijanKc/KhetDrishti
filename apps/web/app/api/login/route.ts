import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getHomeForRole } from "@/lib/roles";
import { createSession } from "@/lib/session";
import { extractFieldErrors, loginSchema } from "@/lib/validation";

const INVALID_CREDENTIALS_MESSAGE = "Phone number or password is incorrect";

// Fixed cost-12 dummy bcrypt hash used when a phone number is not found
// so password verification takes similar time either way.
const DUMMY_PASSWORD_HASH =
  "$2b$12$rV5MNJEmS1yumNYIqVTVTesg.IyWAQlBZFHToXNEbDUBy/oNCwXKq";

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 5;

// In-memory rate limit store keyed by `${phone}:${ip}`.
// Note: resets on server restart and is per-process; will be replaced with a shared store later.
const failedAttempts = new Map<string, { count: number; resetAt: number }>();

function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) {
      return firstIp;
    }
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}

function getRateLimitKey(phone: string, request: Request): string {
  return `${phone}:${getClientIp(request)}`;
}

function isRateLimited(key: string, now: number): boolean {
  const entry = failedAttempts.get(key);
  if (!entry) {
    return false;
  }
  if (now >= entry.resetAt) {
    failedAttempts.delete(key);
    return false;
  }
  return entry.count >= MAX_FAILED_ATTEMPTS;
}

function recordFailedAttempt(key: string, now: number): void {
  const existing = failedAttempts.get(key);
  if (!existing || now >= existing.resetAt) {
    failedAttempts.set(key, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
    return;
  }
  existing.count += 1;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please enter your phone number and password.",
        fieldErrors: extractFieldErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  const { phone, password } = parsed.data;
  const now = Date.now();
  const rateLimitKey = getRateLimitKey(phone, request);

  if (isRateLimited(rateLimitKey, now)) {
    return NextResponse.json(
      {
        error:
          "Too many failed login attempts. Please wait 15 minutes and try again.",
      },
      { status: 429 }
    );
  }

  try {
    const user = await prisma.user.findUnique({
      where: { phone },
      select: {
        id: true,
        passwordHash: true,
        role: true,
        isActive: true,
      },
    });

    // Always run bcrypt.compare to avoid leaking whether the phone number exists.
    const hashToCheck = user ? user.passwordHash : DUMMY_PASSWORD_HASH;
    const passwordMatches = await bcrypt.compare(password, hashToCheck);

    if (!user || !passwordMatches || !user.isActive || user.role !== "FARMER") {
      recordFailedAttempt(rateLimitKey, now);
      return NextResponse.json(
        { error: INVALID_CREDENTIALS_MESSAGE },
        { status: 401 }
      );
    }

    failedAttempts.delete(rateLimitKey);
    await createSession(user.id, user.role);

    return NextResponse.json({
      ok: true,
      redirectTo: getHomeForRole(user.role),
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to sign in right now. Please try again later." },
      { status: 500 }
    );
  }
}
