import { LAND_UNIT_TO_M2, type LandUnit } from "@/lib/land";

// Standard nutrient content of common straight/compound fertilizers:
// - Urea contains 46% Nitrogen (N)
// - DAP (Di-Ammonium Phosphate) contains 18% Nitrogen (N) and 46% Phosphorus (P2O5)
// - MOP (Muriate of Potash) contains 60% Potassium (K2O)
export const UREA_N_CONTENT = 0.46;
export const DAP_N_CONTENT = 0.18;
export const DAP_P2O5_CONTENT = 0.46;
export const MOP_K2O_CONTENT = 0.6;

// SI definition: 1 hectare = 10,000 square metres.
export const M2_PER_HECTARE = 10_000;

export interface CalculateFertilizerInput {
  n: number;
  p2o5: number;
  k2o: number;
  areaHa: number;
}

export interface CalculateFertilizerResult {
  dap_kg: number;
  urea_kg: number;
  mop_kg: number;
  n_from_dap: number;
  dapCoversAllN: boolean;
}

// Convert user-entered area and local land unit to hectares via square metres using lib/land.ts.
export function areaToHectares(area: number, unit: LandUnit): number {
  if (!Number.isFinite(area) || area <= 0) {
    throw new Error("Area must be a finite number greater than 0.");
  }
  const m2Factor = LAND_UNIT_TO_M2[unit];
  if (!Number.isFinite(m2Factor) || m2Factor <= 0) {
    throw new Error("Unsupported land unit.");
  }
  const squareMeters = area * m2Factor;
  return squareMeters / M2_PER_HECTARE;
}

/**
 * Pure fertilizer dose calculation from per-hectare nutrient norms (kg/ha) and area (ha).
 *
 * Step 1: Scale per-hectare nutrient requirements to the plot's hectare area:
 *   need_N = n * areaHa, need_P2O5 = p2o5 * areaHa, need_K2O = k2o * areaHa
 * Step 2: Calculate DAP needed to supply 100% of P2O5 (DAP has 46% P2O5).
 * Step 3: Because DAP also supplies 18% Nitrogen (N), subtract the N contributed by DAP
 *   from total need_N before computing Urea, so nitrogen is not double-applied.
 *   If DAP alone supplies >= need_N, dapCoversAllN is true and Urea is exactly 0.
 * Step 4: Calculate MOP needed to supply K2O (MOP has 60% K2O).
 *
 * Values are returned unrounded; round only at display time.
 */
export function calculateFertilizer({
  n,
  p2o5,
  k2o,
  areaHa,
}: CalculateFertilizerInput): CalculateFertilizerResult {
  if (
    !Number.isFinite(n) ||
    !Number.isFinite(p2o5) ||
    !Number.isFinite(k2o) ||
    n < 0 ||
    p2o5 < 0 ||
    k2o < 0
  ) {
    throw new Error("Nutrient norms must be finite non-negative numbers.");
  }

  if (!Number.isFinite(areaHa) || areaHa <= 0) {
    throw new Error("Area in hectares must be a finite number greater than 0.");
  }

  const need_N = n * areaHa;
  const need_P2O5 = p2o5 * areaHa;
  const need_K2O = k2o * areaHa;

  const dap_kg = need_P2O5 / DAP_P2O5_CONTENT;
  const n_from_dap = dap_kg * DAP_N_CONTENT;
  const dapCoversAllN = n_from_dap >= need_N;
  const urea_kg = dapCoversAllN ? 0 : (need_N - n_from_dap) / UREA_N_CONTENT;
  const mop_kg = need_K2O / MOP_K2O_CONTENT;

  return {
    dap_kg,
    urea_kg,
    mop_kg,
    n_from_dap,
    dapCoversAllN,
  };
}
