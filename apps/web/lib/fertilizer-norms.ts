import { z } from "zod";

export type FertilizerCrop = "potato" | "tomato" | "maize";
export const FERTILIZER_CROPS = ["potato", "tomato", "maize"] as const;

export interface FertilizerReference {
  title: string;
  publisher: string;
  year?: number;
  url?: string;
}

function isHttpUrl(value: string): boolean {
  try {
    const protocol = new URL(value).protocol;
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}

export const fertilizerReferenceSchema = z
  .object({
    title: z.string().trim().min(1),
    publisher: z.string().trim().min(1),
    year: z.number().int().positive().max(9999).optional(),
    url: z.preprocess(
      (value) => (value === "" ? undefined : value),
      z.string().url().refine(isHttpUrl).optional()
    ),
  })
  .strict();

export const fertilizerReferencesSchema = z
  .array(fertilizerReferenceSchema)
  .max(5);

export const fertilizerNormUpdateSchema = z
  .object({
    nKgPerHa: z.number().finite().gt(0).max(1000).nullable(),
    p2o5KgPerHa: z.number().finite().gt(0).max(1000).nullable(),
    k2oKgPerHa: z.number().finite().gt(0).max(1000).nullable(),
    fymTPerHa: z.number().finite().gt(0).max(100).nullable(),
    applicationNote: z.string().max(500),
    references: fertilizerReferencesSchema,
    reviewedBy: z.string().max(80),
    verifiedNote: z.string().max(200),
    verified: z.boolean(),
  })
  .strict()
  .superRefine((value, context) => {
    if (
      value.verified &&
      !canVerifyFertilizerNorm({
        n_kg_per_ha: value.nKgPerHa,
        p2o5_kg_per_ha: value.p2o5KgPerHa,
        k2o_kg_per_ha: value.k2oKgPerHa,
        references: value.references,
      })
    ) {
      context.addIssue({
        code: "custom",
        path: ["verified"],
        message: "Verification requires N, P2O5, K2O, and at least one reference.",
      });
    }
  });

export interface FertilizerNorm {
  crop: FertilizerCrop;
  n_kg_per_ha: number | null;
  p2o5_kg_per_ha: number | null;
  k2o_kg_per_ha: number | null;
  fym_t_per_ha: number | null;
  applicationNote: string | null;
  source: string | null;
  references: FertilizerReference[];
  reviewedBy: string | null;
  verified: boolean;
  verifiedNote: string | null;
  verifiedAt: string | null;
}

export interface ReadyFertilizerNorm extends FertilizerNorm {
  n_kg_per_ha: number;
  p2o5_kg_per_ha: number;
  k2o_kg_per_ha: number;
  references: [FertilizerReference, ...FertilizerReference[]];
  verified: true;
}

export function emptyFertilizerNorm(crop: FertilizerCrop): FertilizerNorm {
  return {
    crop,
    n_kg_per_ha: null,
    p2o5_kg_per_ha: null,
    k2o_kg_per_ha: null,
    fym_t_per_ha: null,
    applicationNote: null,
    source: null,
    references: [],
    reviewedBy: null,
    verified: false,
    verifiedNote: null,
    verifiedAt: null,
  };
}

export function isFertilizerNormReady(
  norm: FertilizerNorm
): norm is ReadyFertilizerNorm {
  return (
    norm.verified === true &&
    typeof norm.n_kg_per_ha === "number" &&
    Number.isFinite(norm.n_kg_per_ha) &&
    typeof norm.p2o5_kg_per_ha === "number" &&
    Number.isFinite(norm.p2o5_kg_per_ha) &&
    typeof norm.k2o_kg_per_ha === "number" &&
    Number.isFinite(norm.k2o_kg_per_ha) &&
    norm.references.length > 0
  );
}

export function canVerifyFertilizerNorm(
  norm: Pick<
    FertilizerNorm,
    "n_kg_per_ha" | "p2o5_kg_per_ha" | "k2o_kg_per_ha" | "references"
  >
): boolean {
  return (
    typeof norm.n_kg_per_ha === "number" &&
    Number.isFinite(norm.n_kg_per_ha) &&
    typeof norm.p2o5_kg_per_ha === "number" &&
    Number.isFinite(norm.p2o5_kg_per_ha) &&
    typeof norm.k2o_kg_per_ha === "number" &&
    Number.isFinite(norm.k2o_kg_per_ha) &&
    norm.references.length > 0
  );
}

type FertilizerNumbers = Pick<
  FertilizerNorm,
  "n_kg_per_ha" | "p2o5_kg_per_ha" | "k2o_kg_per_ha" | "fym_t_per_ha"
>;

export function fertilizerNumbersChanged(
  current: FertilizerNumbers,
  next: FertilizerNumbers
): boolean {
  return (
    current.n_kg_per_ha !== next.n_kg_per_ha ||
    current.p2o5_kg_per_ha !== next.p2o5_kg_per_ha ||
    current.k2o_kg_per_ha !== next.k2o_kg_per_ha ||
    current.fym_t_per_ha !== next.fym_t_per_ha
  );
}

export function nextFertilizerVerifiedState(
  current: (FertilizerNumbers & { verified: boolean }) | null,
  nextNumbers: FertilizerNumbers,
  requestedVerified: boolean
): boolean {
  return current?.verified && fertilizerNumbersChanged(current, nextNumbers)
    ? false
    : requestedVerified;
}

export function isFertilizerCrop(value: string): value is FertilizerCrop {
  return (FERTILIZER_CROPS as readonly string[]).includes(value);
}

function fromDatabaseRow(row: {
  crop: string;
  nKgPerHa: number | null;
  p2o5KgPerHa: number | null;
  k2oKgPerHa: number | null;
  fymTPerHa: number | null;
  applicationNote: string | null;
  source: string | null;
  references: unknown;
  reviewedBy: string | null;
  verified: boolean;
  verifiedNote: string | null;
  verifiedAt: Date | null;
}): FertilizerNorm | null {
  if (!isFertilizerCrop(row.crop)) {
    return null;
  }
  const parsedReferences = fertilizerReferencesSchema.safeParse(row.references);
  return {
    crop: row.crop,
    n_kg_per_ha: row.nKgPerHa,
    p2o5_kg_per_ha: row.p2o5KgPerHa,
    k2o_kg_per_ha: row.k2oKgPerHa,
    fym_t_per_ha: row.fymTPerHa,
    applicationNote: row.applicationNote,
    source: row.source,
    references: parsedReferences.success ? parsedReferences.data : [],
    reviewedBy: row.reviewedBy,
    verified: row.verified,
    verifiedNote: row.verifiedNote,
    verifiedAt: row.verifiedAt?.toISOString() ?? null,
  };
}

export async function getFertilizerNorm(
  crop: FertilizerCrop
): Promise<FertilizerNorm> {
  const { prisma } = await import("@/lib/prisma");
  const row = await prisma.fertilizerNorm.findUnique({ where: { crop } });
  return row ? fromDatabaseRow(row) ?? emptyFertilizerNorm(crop) : emptyFertilizerNorm(crop);
}

export async function getFertilizerNorms(): Promise<FertilizerNorm[]> {
  const { prisma } = await import("@/lib/prisma");
  const rows = await prisma.fertilizerNorm.findMany();
  const byCrop = new Map(
    rows
      .map(fromDatabaseRow)
      .filter((norm): norm is FertilizerNorm => norm !== null)
      .map((norm) => [norm.crop, norm])
  );
  return FERTILIZER_CROPS.map(
    (crop) => byCrop.get(crop) ?? emptyFertilizerNorm(crop)
  );
}
