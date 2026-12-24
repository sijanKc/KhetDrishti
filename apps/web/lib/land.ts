export const LAND_UNITS = ["ropani", "aana", "kattha", "bigha"] as const;
export type LandUnit = (typeof LAND_UNITS)[number];

// Conversion factors to square meters (m²).
// Note: These factors MUST be verified before the final report because
// hill (ropani/aana) and terai (kattha/bigha) land measurement units differ.
export const LAND_UNIT_TO_M2: Record<LandUnit, number> = {
  ropani: 508.74,
  aana: 31.8,
  kattha: 338.63,
  bigha: 6772.63,
};

// Pure helper to convert a land area from one unit to another via m².
export function convertLandArea(
  area: number,
  from: LandUnit,
  to: LandUnit
): number {
  if (!Number.isFinite(area) || area < 0) {
    return 0;
  }
  if (from === to) {
    return area;
  }
  const squareMeters = area * LAND_UNIT_TO_M2[from];
  return squareMeters / LAND_UNIT_TO_M2[to];
}

// Pick a sensible secondary unit to show an equivalent area line (e.g. "= 4.2 aana").
export function getEquivalentUnit(unit: LandUnit): LandUnit {
  switch (unit) {
    case "ropani":
      return "aana";
    case "aana":
      return "ropani";
    case "kattha":
      return "bigha";
    case "bigha":
      return "kattha";
  }
}

export function formatAreaValue(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  if (Number.isInteger(rounded)) {
    return String(rounded);
  }
  return rounded.toFixed(2).replace(/\.?0+$/, "");
}
