import { NextResponse } from "next/server";
import { getActiveSessionUser } from "@/lib/auth";
import { areaToHectares, calculateFertilizer } from "@/lib/fertilizer";
import {
  getFertilizerNorm,
  type FertilizerCrop,
  isFertilizerNormReady,
} from "@/lib/fertilizer-norms";
import { LAND_UNITS, type LandUnit } from "@/lib/land";
import { prisma } from "@/lib/prisma";
import {
  extractFieldErrors,
  fertilizerCalculateSchema,
  SCAN_CROPS,
} from "@/lib/validation";

function isValidCrop(value: string): value is FertilizerCrop {
  return (SCAN_CROPS as readonly string[]).includes(value);
}

function isValidUnit(value: string): value is LandUnit {
  return (LAND_UNITS as readonly string[]).includes(value);
}

export async function POST(request: Request) {
  const user = await getActiveSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  if (user.role !== "FARMER") {
    return NextResponse.json(
      { error: "Only farmer accounts can access the fertilizer calculator." },
      { status: 403 }
    );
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

  const parsed = fertilizerCalculateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check your calculator inputs.",
        fieldErrors: extractFieldErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  let crop: FertilizerCrop;
  let area: number;
  let unit: LandUnit;
  let plotName: string | null = null;

  try {
    if (parsed.data.mode === "plot") {
      // Read plot on the server and enforce ownership by session userId.
      const plot = await prisma.plot.findFirst({
        where: {
          id: parsed.data.plotId,
          userId: user.id,
        },
        select: {
          name: true,
          crop: true,
          area: true,
          unit: true,
        },
      });

      if (!plot) {
        return NextResponse.json(
          { error: "Plot not found.", code: "plotNotFound" },
          { status: 404 }
        );
      }

      if (
        !isValidCrop(plot.crop) ||
        !isValidUnit(plot.unit) ||
        !Number.isFinite(plot.area) ||
        plot.area <= 0 ||
        plot.area > 10000
      ) {
        return NextResponse.json(
          { error: "Saved plot details are not valid for calculation." },
          { status: 400 }
        );
      }

      crop = plot.crop;
      area = plot.area;
      unit = plot.unit;
      plotName = plot.name;
    } else {
      crop = parsed.data.crop;
      area = parsed.data.area;
      unit = parsed.data.unit;
    }

    const areaHa = areaToHectares(area, unit);
    const norm = await getFertilizerNorm(crop);

    // Never return numeric norms or kg doses if the crop norm is unverified.
    if (!isFertilizerNormReady(norm)) {
      return NextResponse.json({
        status: "unverified" as const,
        crop,
        area,
        unit,
        areaHa,
        plotName,
      });
    }

    const result = calculateFertilizer({
      n: norm.n_kg_per_ha,
      p2o5: norm.p2o5_kg_per_ha,
      k2o: norm.k2o_kg_per_ha,
      areaHa,
    });

    const fym_tonnes =
      norm.fym_t_per_ha !== null && Number.isFinite(norm.fym_t_per_ha)
        ? norm.fym_t_per_ha * areaHa
        : null;

    return NextResponse.json({
      status: "ready" as const,
      crop,
      area,
      unit,
      areaHa,
      plotName,
      norm: {
        n_kg_per_ha: norm.n_kg_per_ha,
        p2o5_kg_per_ha: norm.p2o5_kg_per_ha,
        k2o_kg_per_ha: norm.k2o_kg_per_ha,
        fym_t_per_ha: norm.fym_t_per_ha,
        applicationNote: norm.applicationNote,
        source: norm.source,
        references: norm.references,
        reviewedBy: norm.reviewedBy,
      },
      result: {
        urea_kg: result.urea_kg,
        dap_kg: result.dap_kg,
        mop_kg: result.mop_kg,
        n_from_dap: result.n_from_dap,
        dapCoversAllN: result.dapCoversAllN,
        fym_tonnes,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Could not calculate fertilizer right now." },
      { status: 500 }
    );
  }
}
