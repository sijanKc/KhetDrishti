import { NextResponse } from "next/server";
import { getActiveSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { extractFieldErrors, updatePlotSchema } from "@/lib/validation";

function parseOptionalDate(value: string | null | undefined): Date | null {
  if (!value || value.trim() === "") {
    return null;
  }
  const [yearStr, monthStr, dayStr] = value.trim().split("-");
  return new Date(
    Date.UTC(Number(yearStr), Number(monthStr) - 1, Number(dayStr))
  );
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getActiveSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id || typeof id !== "string") {
    return NextResponse.json({ error: "Plot not found." }, { status: 404 });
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

  const parsed = updatePlotSchema.safeParse(body);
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
    const existing = await prisma.plot.findFirst({
      where: { id, userId: user.id },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Plot not found." }, { status: 404 });
    }

    const plot = await prisma.plot.update({
      where: { id: existing.id },
      data: {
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

    return NextResponse.json({ plot });
  } catch {
    return NextResponse.json(
      { error: "Could not update plot right now." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getActiveSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id || typeof id !== "string") {
    return NextResponse.json({ error: "Plot not found." }, { status: 404 });
  }

  try {
    const deleted = await prisma.plot.deleteMany({
      where: { id, userId: user.id },
    });

    if (deleted.count === 0) {
      return NextResponse.json({ error: "Plot not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Could not delete plot right now." },
      { status: 500 }
    );
  }
}
