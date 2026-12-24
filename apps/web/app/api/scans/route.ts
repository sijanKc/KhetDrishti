import { NextResponse } from "next/server";
import { getActiveSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MIN_CONFIDENCE, MIN_CROP_MATCH } from "@/lib/scan-rules";
import { createScanSchema, extractFieldErrors } from "@/lib/validation";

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

  const parsed = createScanSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid scan data.",
        fieldErrors: extractFieldErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  const { crop, cropMatch, results } = parsed.data;
  const sortedResults = [...results].sort((a, b) => b.confidence - a.confidence);
  const top1 = sortedResults[0];

  // Recompute top prediction and uncertainty flag strictly on the server.
  const topCode = top1.code;
  const topConfidence = top1.confidence;
  const uncertain =
    topConfidence < MIN_CONFIDENCE || cropMatch < MIN_CROP_MATCH;

  try {
    const scan = await prisma.scan.create({
      data: {
        userId: user.id,
        crop,
        cropMatch,
        topCode,
        topConfidence,
        results: sortedResults,
        uncertain,
      },
      select: { id: true },
    });

    return NextResponse.json({ id: scan.id }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Could not save scan right now." },
      { status: 500 }
    );
  }
}
