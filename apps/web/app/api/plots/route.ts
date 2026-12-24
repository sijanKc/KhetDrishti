import { NextResponse } from "next/server";
import { getActiveSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  createPlotSchema,
  extractFieldErrors,
  MAX_PLOTS_PER_USER,
} from "@/lib/validation";

function parseOptionalDate(value: string | null | undefined): Date | null {
  if (!value || value.trim() === "") {
    return null;
  }
  const [yearStr, monthStr, dayStr] = value.trim().split("-");
  return new Date(
    Date.UTC(Number(yearStr), Number(monthStr) - 1, Number(dayStr))
  );
}

export async function GET() {
  const user = await getActiveSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  try {
    const plots = await prisma.plot.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        crop: true,
        area: true,
        unit: true,
        plantedOn: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ plots });
  } catch {
    return NextResponse.json(
      { error: "Could not load plots right now." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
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

  const parsed = createPlotSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check your plot details.",
        fieldErrors: extractFieldErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  try {
    const count = await prisma.plot.count({
      where: { userId: user.id },
    });

    if (count >= MAX_PLOTS_PER_USER) {
      return NextResponse.json(
        {
          error: `You can add up to ${MAX_PLOTS_PER_USER} plots.`,
          code: "plotLimitReached",
        },
        { status: 400 }
      );
    }

    const plot = await prisma.plot.create({
      data: {
        userId: user.id,
        name: parsed.data.name,
        crop: parsed.data.crop,
        area: parsed.data.area,
        unit: parsed.data.unit,
        plantedOn: parseOptionalDate(parsed.data.plantedOn),
      },
      select: {
        id: true,
        name: true,
        crop: true,
        area: true,
        unit: true,
        plantedOn: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ plot }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Could not save plot right now." },
      { status: 500 }
    );
  }
}
