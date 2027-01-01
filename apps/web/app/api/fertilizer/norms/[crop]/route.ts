import { NextResponse } from "next/server";
import { getFertilizerNorm, isFertilizerCrop, isFertilizerNormReady } from "@/lib/fertilizer-norms";

export async function GET(
  _request: Request,
  context: { params: Promise<{ crop: string }> }
) {
  const { crop } = await context.params;
  if (!isFertilizerCrop(crop)) {
    return NextResponse.json({ error: "Crop not found." }, { status: 404 });
  }

  try {
    const norm = await getFertilizerNorm(crop);
    if (!isFertilizerNormReady(norm)) {
      return NextResponse.json({ status: "unverified", crop });
    }
    return NextResponse.json({
      status: "ready",
      crop,
      norm: {
        n_kg_per_ha: norm.n_kg_per_ha,
        p2o5_kg_per_ha: norm.p2o5_kg_per_ha,
        k2o_kg_per_ha: norm.k2o_kg_per_ha,
        fym_t_per_ha: norm.fym_t_per_ha,
        applicationNote: norm.applicationNote,
        references: norm.references,
        reviewedBy: norm.reviewedBy,
      },
    });
  } catch (error) {
    console.error("[fertilizer:norm] Load failed.", {
      type: error instanceof Error ? error.name : typeof error,
    });
    return NextResponse.json(
      { error: "Unable to load fertilizer information right now." },
      { status: 500 }
    );
  }
}
