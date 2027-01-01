import { NextResponse } from "next/server";
import { writeAudit } from "@/lib/audit-stub";
import { getActiveSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createRateLimiter } from "@/lib/rate-limit";
import { emptyBodySchema, entityIdSchema } from "@/lib/validation";

const ONE_HOUR_MS = 60 * 60 * 1000;
// In-memory rate limiter (resets on server restart and is per-process).
const revealPhoneLimiter = createRateLimiter(30, ONE_HOUR_MS);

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
    return NextResponse.json({ error: "Farmer not found." }, { status: 404 });
  }

  if (!revealPhoneLimiter.consume(admin.id)) {
    return NextResponse.json(
      { error: "Too many phone reveals. Please wait an hour and try again." },
      { status: 429 }
    );
  }

  try {
    const farmer = await prisma.user.findFirst({
      where: {
        id: parsedParams.data.id,
        role: "FARMER",
      },
      select: {
        id: true,
        phone: true,
      },
    });

    if (!farmer) {
      return NextResponse.json({ error: "Farmer not found." }, { status: 404 });
    }

    await writeAudit({
      action: "PHONE_REVEALED",
      actorId: admin.id,
      targetId: farmer.id,
      meta: { farmerId: farmer.id },
    });

    return NextResponse.json(
      { phone: farmer.phone },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to reveal phone number right now." },
      { status: 500 }
    );
  }
}
