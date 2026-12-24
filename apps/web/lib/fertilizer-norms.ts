// Fill from NARC / Krishi Diary / Department of Agriculture. Record the exact source.
// Set verified = true only after a technician has checked it. Norms differ for hill and terai and with soil tests.

export type FertilizerCrop = "potato" | "tomato" | "maize";

export interface FertilizerNorm {
  n_kg_per_ha: number | null;
  p2o5_kg_per_ha: number | null;
  k2o_kg_per_ha: number | null;
  fym_t_per_ha: number | null;
  applicationNote: string | null;
  source: string | null;
  verified: boolean;
}

export interface ReadyFertilizerNorm extends FertilizerNorm {
  n_kg_per_ha: number;
  p2o5_kg_per_ha: number;
  k2o_kg_per_ha: number;
  verified: true;
}

export const FERTILIZER_NORMS: Record<FertilizerCrop, FertilizerNorm> = {
  potato: {
    n_kg_per_ha: null,
    p2o5_kg_per_ha: null,
    k2o_kg_per_ha: null,
    fym_t_per_ha: null,
    applicationNote: null,
    source: null,
    verified: false,
  },
  tomato: {
    n_kg_per_ha: null,
    p2o5_kg_per_ha: null,
    k2o_kg_per_ha: null,
    fym_t_per_ha: null,
    applicationNote: null,
    source: null,
    verified: false,
  },
  maize: {
    n_kg_per_ha: null,
    p2o5_kg_per_ha: null,
    k2o_kg_per_ha: null,
    fym_t_per_ha: null,
    applicationNote: null,
    source: null,
    verified: false,
  },
};

// A crop counts as ready only when N, P2O5, and K2O are all finite numbers and verified is true.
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
    Number.isFinite(norm.k2o_kg_per_ha)
  );
}
