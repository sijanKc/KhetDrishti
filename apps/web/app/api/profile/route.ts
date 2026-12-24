import { NextResponse } from "next/server";
import { getActiveSessionUser } from "@/lib/auth";
import { PROVINCES } from "@/lib/nepal-locations";
import { prisma } from "@/lib/prisma";
import { extractFieldErrors, updateProfileSchema } from "@/lib/validation";

export async function PATCH(request: Request) {
  const user = await getActiveSessionUser();
  if (!user) {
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

  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check your profile details.",
        fieldErrors: extractFieldErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  try {
    const existingProfile = await prisma.farmerProfile.findUnique({
      where: { userId: user.id },
      select: { province: true },
    });

    if (!existingProfile) {
      return NextResponse.json(
        { error: "Profile not found." },
        { status: 404 }
      );
    }

    // Province is read-only; validate the chosen district against the saved province.
    const validDistricts = Object.hasOwn(PROVINCES, existingProfile.province)
      ? PROVINCES[existingProfile.province]
      : [];

    if (!validDistricts.includes(parsed.data.district)) {
      return NextResponse.json(
        {
          error: "Please select a valid district for your province.",
          fieldErrors: { district: "districtRequired" },
        },
        { status: 400 }
      );
    }

    const palikaValue =
      parsed.data.palika && parsed.data.palika.trim().length > 0
        ? parsed.data.palika.trim()
        : null;

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { name: parsed.data.name },
        select: { id: true },
      }),
      prisma.farmerProfile.update({
        where: { userId: user.id },
        data: {
          district: parsed.data.district,
          palika: palikaValue,
        },
        select: { id: true },
      }),
    ]);

    return NextResponse.json({
      ok: true,
      name: parsed.data.name,
      district: parsed.data.district,
      palika: palikaValue,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not update profile right now." },
      { status: 500 }
    );
  }
}
