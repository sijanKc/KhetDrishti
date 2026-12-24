import assert from "node:assert/strict";
import { areaToHectares, calculateFertilizer } from "../lib/fertilizer";
import {
  FERTILIZER_NORMS,
  isFertilizerNormReady,
} from "../lib/fertilizer-norms";
import { LAND_UNIT_TO_M2, LAND_UNITS } from "../lib/land";

// TEST FIXTURE ONLY — not an agronomic recommendation.
const TEST_FIXTURE_NORM = {
  n: 100,
  p2o5: 60,
  k2o: 40,
};

function assertApprox(actual: number, expected: number, tolerance: number, label: string) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${label}: expected ~${expected}, got ${actual}`
  );
}

// 1. Standard test fixture: n=100, p2o5=60, k2o=40, area=1 ha
{
  const result = calculateFertilizer({
    ...TEST_FIXTURE_NORM,
    areaHa: 1,
  });

  assertApprox(result.dap_kg, 130.43, 0.01, "DAP kg");
  assertApprox(result.n_from_dap, 23.48, 0.01, "N from DAP");
  assertApprox(result.urea_kg, 166.35, 0.01, "Urea kg");
  assertApprox(result.mop_kg, 66.67, 0.01, "MOP kg");
  assert.equal(result.dapCoversAllN, false);
}

// 2. Very small area (e.g. 1 aana = 0.00318 ha) returns unrounded positive values
{
  const smallAreaHa = areaToHectares(1, "aana");
  const result = calculateFertilizer({
    ...TEST_FIXTURE_NORM,
    areaHa: smallAreaHa,
  });

  assert.ok(result.dap_kg > 0 && result.dap_kg < 1);
  assert.ok(result.urea_kg > 0 && result.urea_kg < 1);
  assert.ok(result.mop_kg > 0 && result.mop_kg < 1);
  assert.equal(result.dapCoversAllN, false);
}

// 3. Input where DAP alone covers all N (urea must be exact 0 and dapCoversAllN true)
{
  // Test fixture only: P2O5=60 gives ~130.43 kg DAP -> ~23.48 kg N >= n=20
  const result = calculateFertilizer({
    n: 20,
    p2o5: 60,
    k2o: 40,
    areaHa: 1,
  });

  assert.equal(result.dapCoversAllN, true);
  assert.equal(result.urea_kg, 0);
  assert.equal(Object.is(result.urea_kg, -0), false);
}

// 4. Zero area, negative, NaN, and Infinity inputs are rejected
{
  assert.throws(() =>
    calculateFertilizer({ ...TEST_FIXTURE_NORM, areaHa: 0 })
  );
  assert.throws(() =>
    calculateFertilizer({ ...TEST_FIXTURE_NORM, areaHa: -0.5 })
  );
  assert.throws(() =>
    calculateFertilizer({ ...TEST_FIXTURE_NORM, areaHa: Number.NaN })
  );
  assert.throws(() =>
    calculateFertilizer({ ...TEST_FIXTURE_NORM, areaHa: Number.POSITIVE_INFINITY })
  );
  assert.throws(() =>
    calculateFertilizer({ n: -1, p2o5: 60, k2o: 40, areaHa: 1 })
  );
  assert.throws(() =>
    calculateFertilizer({ n: 100, p2o5: Number.NaN, k2o: 40, areaHa: 1 })
  );
  assert.throws(() =>
    calculateFertilizer({ n: 100, p2o5: 60, k2o: -5, areaHa: 1 })
  );

  assert.throws(() => areaToHectares(0, "ropani"));
  assert.throws(() => areaToHectares(-1, "kattha"));
  assert.throws(() => areaToHectares(Number.NaN, "bigha"));
}

// 5. Unit conversion of 1 ropani / aana / kattha / bigha into hectares matching lib/land.ts
{
  for (const unit of LAND_UNITS) {
    const ha = areaToHectares(1, unit);
    const expectedHa = LAND_UNIT_TO_M2[unit] / 10_000;
    assertApprox(ha, expectedHa, 1e-12, `1 ${unit} in ha`);
  }
}

// 6. All norms start unverified (null + verified=false) and are not ready
{
  for (const crop of Object.keys(FERTILIZER_NORMS) as Array<
    keyof typeof FERTILIZER_NORMS
  >) {
    assert.equal(isFertilizerNormReady(FERTILIZER_NORMS[crop]), false);
  }

  assert.equal(
    isFertilizerNormReady({
      n_kg_per_ha: 100,
      p2o5_kg_per_ha: 60,
      k2o_kg_per_ha: 40,
      fym_t_per_ha: null,
      applicationNote: null,
      source: "Test",
      verified: false,
    }),
    false
  );

  assert.equal(
    isFertilizerNormReady({
      n_kg_per_ha: 100,
      p2o5_kg_per_ha: 60,
      k2o_kg_per_ha: 40,
      fym_t_per_ha: null,
      applicationNote: null,
      source: "Test",
      verified: true,
    }),
    true
  );
}

console.log("Fertilizer calculation tests passed.");
