import {
  assertDistrictZoneCoverage,
  BS_MONTHS,
  estimateBsMonth,
  FARMING_CALENDAR,
  HIMAL_DISTRICTS,
  MONTH_TO_PERIOD,
  MULTI_ZONE_DISTRICTS,
  PAHAD_DISTRICTS,
  PERIODS,
  TERAI_DISTRICTS,
  UNVERIFIED_ZONE_DISTRICTS,
  ZONES,
} from "../lib/farming-calendar";
import { PROVINCES } from "../lib/nepal-locations";

// 1. Verify all 77 districts in PROVINCES are covered exactly once.
assertDistrictZoneCoverage();

const totalMapped =
  HIMAL_DISTRICTS.length +
  PAHAD_DISTRICTS.length +
  TERAI_DISTRICTS.length +
  UNVERIFIED_ZONE_DISTRICTS.length;

if (totalMapped !== 77) {
  throw new Error(`Expected 77 mapped districts, got ${totalMapped}`);
}

const allProvinceDistricts = new Set(Object.values(PROVINCES).flat());
for (const district of MULTI_ZONE_DISTRICTS) {
  if (!allProvinceDistricts.has(district)) {
    throw new Error(`Multi-zone district missing from PROVINCES: ${district}`);
  }
}

// 2. Verify all 12 BS months map to a valid period.
if (BS_MONTHS.length !== 12) {
  throw new Error(`Expected 12 BS months, got ${BS_MONTHS.length}`);
}
const periodIds = new Set(PERIODS.map((p) => p.id));
for (const month of BS_MONTHS) {
  const mappedPeriod = MONTH_TO_PERIOD[month.id];
  if (!periodIds.has(mappedPeriod) || mappedPeriod !== month.periodId) {
    throw new Error(`Invalid period mapping for BS month: ${month.id}`);
  }
}

// 3. Verify all 3 zones x 5 periods exist in FARMING_CALENDAR.
for (const zone of ZONES) {
  for (const period of PERIODS) {
    const entry = FARMING_CALENDAR[zone.id][period.id];
    if (!entry) {
      throw new Error(`Missing calendar entry for ${zone.id} / ${period.id}`);
    }
  }
}

// 4. Verify boundary dates for BS month estimation (15th boundary).
const checks: Array<[Date, string]> = [
  [new Date("2026-04-14T12:00:00+05:45"), "chaitra"],
  [new Date("2026-04-15T12:00:00+05:45"), "baisakh"],
  [new Date("2026-12-14T12:00:00+05:45"), "mangsir"],
  [new Date("2026-12-15T12:00:00+05:45"), "poush"],
  [new Date("2026-01-14T12:00:00+05:45"), "poush"],
  [new Date("2026-01-15T12:00:00+05:45"), "magh"],
];
for (const [date, expected] of checks) {
  const actual = estimateBsMonth(date);
  if (actual !== expected) {
    throw new Error(
      `estimateBsMonth(${date.toISOString()}) = ${actual}, expected ${expected}`
    );
  }
}

console.log(
  "Farming calendar sanity check passed: 77 districts, 12 BS months, 3 zones x 5 periods."
);
