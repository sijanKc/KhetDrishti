import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { Prisma, Role } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { extractFieldErrors, registerSchema } from "@/lib/validation";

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

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check your registration details.",
        fieldErrors: extractFieldErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  const { name, phone, password, province, district, palika, consent } =
    parsed.data;

  try {
    const passwordHash = await bcrypt.hash(password, 12);

    await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          phone,
          passwordHash,
          // Client can never choose role, isActive, or mustChangePassword.
          role: Role.FARMER,
          isActive: true,
          mustChangePassword: false,
        },
        select: { id: true },
      });

      await tx.farmerProfile.create({
        data: {
          userId: user.id,
          province,
          district,
          palika: palika && palika.length > 0 ? palika : null,
          researchConsent: consent,
        },
        select: { id: true },
      });
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    // MVP trade-off: returning 409 reveals that this phone number is already registered.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          error: "This phone number is already registered.",
          fieldErrors: { phone: "phoneTaken" },
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Unable to create account right now. Please try again later." },
      { status: 500 }
    );
  }
}
