import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createRateLimiter, getClientIp } from "@/lib/rate-limit";
import { extractFieldErrors, forgotPasswordSchema } from "@/lib/validation";

const ONE_HOUR_MS = 60 * 60 * 1000;
const MIN_RESPONSE_TIME_MS = 200;

const SUCCESS_MESSAGE =
  "Request received. The admin will contact you on this phone number to verify your identity. Do not share your password with anyone.";

// In-memory rate limiters (resets on server restart and is per-process).
const phoneRateLimiter = createRateLimiter(3, ONE_HOUR_MS);
const ipRateLimiter = createRateLimiter(10, ONE_HOUR_MS);

async function waitRemainingTime(startedAt: number): Promise<void> {
  const elapsed = Date.now() - startedAt;
  const remaining = MIN_RESPONSE_TIME_MS - elapsed;
  if (remaining > 0) {
    await new Promise((resolve) => setTimeout(resolve, remaining));
  }
}

export async function POST(request: Request) {
  const startedAt = Date.now();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check your name and phone number.",
        fieldErrors: extractFieldErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  const { name, phone } = parsed.data;
  const ip = getClientIp(request);
  const now = Date.now();

  const ipAllowed = ipRateLimiter.consume(ip, now);
  const phoneAllowed = phoneRateLimiter.consume(phone, now);
  if (!ipAllowed || !phoneAllowed) {
    await waitRemainingTime(startedAt);
    return NextResponse.json(
      {
        error:
          "Too many reset requests. Please wait an hour and try again.",
      },
      { status: 429 }
    );
  }

  try {
    // Always perform the same queries regardless of account existence to avoid enumeration.
    const matchedUser = await prisma.user.findUnique({
      where: { phone },
      select: {
        id: true,
        role: true,
        isActive: true,
      },
    });

    const targetUserId =
      matchedUser &&
      matchedUser.isActive &&
      (matchedUser.role === "FARMER" || matchedUser.role === "EXPERT")
        ? matchedUser.id
        : null;

    const existingPending = await prisma.passwordResetRequest.findFirst({
      where: {
        submittedPhone: phone,
        status: "PENDING",
      },
      select: { id: true },
    });

    if (!existingPending) {
      await prisma.passwordResetRequest.create({
        data: {
          userId: targetUserId,
          submittedPhone: phone,
          submittedName: name,
          status: "PENDING",
          ip: ip === "unknown" ? null : ip,
        },
        select: { id: true },
      });
    }

    await waitRemainingTime(startedAt);
    return NextResponse.json(
      { ok: true, message: SUCCESS_MESSAGE },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    await waitRemainingTime(startedAt);
    return NextResponse.json(
      { error: "Unable to submit your request right now. Please try again later." },
      { status: 500 }
    );
  }
}
