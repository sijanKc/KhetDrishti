import assert from "node:assert/strict";
import { areaToHectares, calculateFertilizer } from "../lib/fertilizer";
import {
  canVerifyFertilizerNorm,
  emptyFertilizerNorm,
  fertilizerNormUpdateSchema,
  fertilizerNumbersChanged,
  FERTILIZER_CROPS,
  isFertilizerNormReady,
  nextFertilizerVerifiedState,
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

const TEST_REFERENCE = {
  title: "Test source",
  publisher: "Test publisher",
};

const TEST_NORM = {
  n_kg_per_ha: TEST_FIXTURE_NORM.n,
  p2o5_kg_per_ha: TEST_FIXTURE_NORM.p2o5,
  k2o_kg_per_ha: TEST_FIXTURE_NORM.k2o,
  fym_t_per_ha: null,
  applicationNote: null,
  source: null,
  references: [TEST_REFERENCE],
  reviewedBy: null,
  verifiedNote: null,
  verifiedAt: null,
  crop: "potato" as const,
};

// 6. Norms are ready only with all three nutrient amounts, verification, and a reference.
{
  for (const crop of FERTILIZER_CROPS) {
    assert.equal(isFertilizerNormReady(emptyFertilizerNorm(crop)), false);
  }

  const verifiedNorm = { ...TEST_NORM, verified: true };
  assert.equal(isFertilizerNormReady(verifiedNorm), true);
  assert.equal(
    isFertilizerNormReady({ ...verifiedNorm, n_kg_per_ha: null }),
    false
  );
  assert.equal(
    isFertilizerNormReady({ ...verifiedNorm, p2o5_kg_per_ha: null }),
    false
  );
  assert.equal(
    isFertilizerNormReady({ ...verifiedNorm, k2o_kg_per_ha: null }),
    false
  );
  assert.equal(
    isFertilizerNormReady({ ...verifiedNorm, verified: false }),
    false
  );
  assert.equal(
    isFertilizerNormReady({ ...verifiedNorm, references: [] }),
    false
  );

  assert.equal(canVerifyFertilizerNorm(verifiedNorm), true);
  assert.equal(
    canVerifyFertilizerNorm({ ...verifiedNorm, n_kg_per_ha: null }),
    false
  );
  assert.equal(
    canVerifyFertilizerNorm({ ...verifiedNorm, p2o5_kg_per_ha: null }),
    false
  );
  assert.equal(
    canVerifyFertilizerNorm({ ...verifiedNorm, k2o_kg_per_ha: null }),
    false
  );
  assert.equal(
    canVerifyFertilizerNorm({ ...verifiedNorm, references: [] }),
    false
  );
}

// 7. Any numeric change resets a verified norm; unchanged values do not.
{
  const currentNumbers = {
    n_kg_per_ha: 100,
    p2o5_kg_per_ha: 60,
    k2o_kg_per_ha: 40,
    fym_t_per_ha: 5,
    verified: true,
  };
  const unchanged = {
    n_kg_per_ha: 100,
    p2o5_kg_per_ha: 60,
    k2o_kg_per_ha: 40,
    fym_t_per_ha: 5,
  };
  assert.equal(fertilizerNumbersChanged(currentNumbers, unchanged), false);
  assert.equal(
    nextFertilizerVerifiedState(currentNumbers, unchanged, true),
    true
  );
  for (const changed of [
    { ...unchanged, n_kg_per_ha: 101 },
    { ...unchanged, p2o5_kg_per_ha: 61 },
    { ...unchanged, k2o_kg_per_ha: 41 },
    { ...unchanged, fym_t_per_ha: 6 },
  ]) {
    assert.equal(fertilizerNumbersChanged(currentNumbers, changed), true);
    assert.equal(
      nextFertilizerVerifiedState(currentNumbers, changed, true),
      false
    );
  }
}

// 8. API input ranges and strict object validation
{
  const validUpdate = {
    nKgPerHa: 100,
    p2o5KgPerHa: 60,
    k2oKgPerHa: 40,
    fymTPerHa: 100,
    applicationNote: "",
    references: [{ ...TEST_REFERENCE }],
    reviewedBy: "",
    verifiedNote: "",
    verified: true,
  };
  assert.equal(fertilizerNormUpdateSchema.safeParse(validUpdate).success, true);
  assert.equal(
    fertilizerNormUpdateSchema.safeParse({
      ...validUpdate,
      nKgPerHa: 1000,
      p2o5KgPerHa: 1000,
      k2oKgPerHa: 1000,
    }).success,
    true
  );
  assert.equal(
    fertilizerNormUpdateSchema.safeParse({ ...validUpdate, nKgPerHa: 0 })
      .success,
    false
  );
  assert.equal(
    fertilizerNormUpdateSchema.safeParse({ ...validUpdate, nKgPerHa: 1001 })
      .success,
    false
  );
  assert.equal(
    fertilizerNormUpdateSchema.safeParse({ ...validUpdate, fymTPerHa: 101 })
      .success,
    false
  );
  assert.equal(
    fertilizerNormUpdateSchema.safeParse({ ...validUpdate, fymTPerHa: 0 })
      .success,
    false
  );
  assert.equal(
    fertilizerNormUpdateSchema.safeParse({
      ...validUpdate,
      p2o5KgPerHa: 1001,
    }).success,
    false
  );
  assert.equal(
    fertilizerNormUpdateSchema.safeParse({
      ...validUpdate,
      k2oKgPerHa: 0,
    }).success,
    false
  );
  assert.equal(
    fertilizerNormUpdateSchema.safeParse({
      ...validUpdate,
      applicationNote: "x".repeat(501),
    }).success,
    false
  );
  assert.equal(
    fertilizerNormUpdateSchema.safeParse({
      ...validUpdate,
      reviewedBy: "x".repeat(81),
    }).success,
    false
  );
  assert.equal(
    fertilizerNormUpdateSchema.safeParse({
      ...validUpdate,
      verifiedNote: "x".repeat(201),
    }).success,
    false
  );
  assert.equal(
    fertilizerNormUpdateSchema.safeParse({
      ...validUpdate,
      references: Array.from({ length: 6 }, () => ({ ...TEST_REFERENCE })),
    }).success,
    false
  );
  assert.equal(
    fertilizerNormUpdateSchema.safeParse({
      ...validUpdate,
      references: [{ ...TEST_REFERENCE, url: "ftp://example.org/source" }],
    }).success,
    false
  );
  assert.equal(
    fertilizerNormUpdateSchema.safeParse({
      ...validUpdate,
      unexpected: "value",
    }).success,
    false
  );
  assert.equal(
    fertilizerNormUpdateSchema.safeParse({
      ...validUpdate,
      nKgPerHa: null,
      verified: true,
    }).success,
    false
  );
}

console.log("Fertilizer calculation tests passed.");
