import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";
import { updateLastLoginAtIfAvailable } from "@/lib/last-login";
import { writeAudit } from "@/lib/audit-stub";
import { extractFieldErrors, loginSchema } from "@/lib/validation";

const INVALID_CREDENTIALS_MESSAGE =
  "Phone number or password is incorrect";
const DUMMY_PASSWORD_HASH =
  "$2b$12$rV5MNJEmS1yumNYIqVTVTesg.IyWAQlBZFHToXNEbDUBy/oNCwXKq";
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS_PER_PHONE_IP = 5;
const MAX_FAILED_ATTEMPTS_PER_IP = 20;

// These in-memory limits reset on server restart and are per process.
const failedAttemptsByPhoneIp = new Map<
  string,
  { count: number; resetAt: number }
>();
const failedAttemptsByIp = new Map<
  string,
  { count: number; resetAt: number }
>();

function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) {
      return firstIp;
    }
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function isRateLimited(
  store: Map<string, { count: number; resetAt: number }>,
  key: string,
  maximum: number,
  now: number
): boolean {
  const entry = store.get(key);
  if (!entry) {
    return false;
  }
  if (now >= entry.resetAt) {
    store.delete(key);
    return false;
  }
  return entry.count >= maximum;
}

function recordFailedAttempt(
  store: Map<string, { count: number; resetAt: number }>,
  key: string,
  now: number
): void {
  const entry = store.get(key);
  if (!entry || now >= entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return;
  }
  entry.count += 1;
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
  const ip = getClientIp(request);
  const phoneIpKey = `${phone}:${ip}`;
  if (
    isRateLimited(
      failedAttemptsByPhoneIp,
      phoneIpKey,
      MAX_FAILED_ATTEMPTS_PER_PHONE_IP,
      now
    ) ||
    isRateLimited(
      failedAttemptsByIp,
      ip,
      MAX_FAILED_ATTEMPTS_PER_IP,
      now
    )
  ) {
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
        mustChangePassword: true,
      },
    });

    const passwordMatches = await bcrypt.compare(
      password,
      user ? user.passwordHash : DUMMY_PASSWORD_HASH
    );

    if (
      !user ||
      !passwordMatches ||
      !user.isActive ||
      user.role !== "EXPERT"
    ) {
      recordFailedAttempt(failedAttemptsByPhoneIp, phoneIpKey, now);
      recordFailedAttempt(failedAttemptsByIp, ip, now);
      return NextResponse.json(
        { error: INVALID_CREDENTIALS_MESSAGE },
        { status: 401 }
      );
    }

    failedAttemptsByPhoneIp.delete(phoneIpKey);
    await updateLastLoginAtIfAvailable(user.id);
    await writeAudit({
      action: "expert.login",
      actorId: user.id,
      targetId: user.id,
    });
    await createSession(user.id, user.role);

    return NextResponse.json({
      ok: true,
      redirectTo: user.mustChangePassword ? "/change-password" : "/expert",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to sign in right now. Please try again later." },
      { status: 500 }
    );
  }
}
