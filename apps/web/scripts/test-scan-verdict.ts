import assert from "node:assert/strict";
import { getScanVerdict } from "../lib/scan-verdict";

// 1. not_leaf
assert.deepEqual(
  getScanVerdict(
    {
      crop: "potato",
      status: "not_leaf",
      crop_match: 0.1,
      top3: [{ code: "Potato___Early_blight", confidence: 0.95 }],
    },
    "potato"
  ),
  { kind: "not_leaf", level: null }
);

// 2. needs_expert (takes priority over crop_mismatch and top3)
assert.deepEqual(
  getScanVerdict(
    {
      crop: "tomato",
      status: "needs_expert",
      crop_match: 0.45,
      crop_mismatch: true,
      predicted_crop: "potato",
      top3: [{ code: "Tomato___Late_blight", confidence: 0.92 }],
    },
    "tomato"
  ),
  { kind: "needs_expert", level: null }
);

// 3. crop_mismatch with a different predicted crop
assert.deepEqual(
  getScanVerdict(
    {
      crop: "potato",
      status: "accept",
      crop_match: 0.35,
      crop_mismatch: true,
      predicted_crop: "tomato",
      top3: [{ code: "Tomato___Early_blight", confidence: 0.88 }],
    },
    "potato"
  ),
  { kind: "crop_mismatch", level: null }
);

// 3b. crop_mismatch without a different predicted crop safely falls back to needs_expert
assert.deepEqual(
  getScanVerdict(
    {
      crop: "potato",
      status: "accept",
      crop_match: 0.35,
      crop_mismatch: true,
      predicted_crop: "potato",
      top3: [{ code: "Potato___Early_blight", confidence: 0.88 }],
    },
    "potato"
  ),
  { kind: "needs_expert", level: null }
);

// 4. healthy (strong match)
assert.deepEqual(
  getScanVerdict(
    {
      crop: "maize",
      status: "accept",
      crop_match: 0.92,
      top3: [
        { code: "Corn_(maize)___healthy", confidence: 0.94 },
        { code: "Corn_(maize)___Common_rust_", confidence: 0.04 },
        { code: "Corn_(maize)___Northern_Leaf_Blight", confidence: 0.02 },
      ],
    },
    "maize"
  ),
  { kind: "healthy", level: "strong" }
);

// 5. disease — strong match (>= 0.90)
assert.deepEqual(
  getScanVerdict(
    {
      crop: "potato",
      status: "accept",
      crop_match: 0.95,
      top3: [
        { code: "Potato___Late_blight", confidence: 0.92 },
        { code: "Potato___Early_blight", confidence: 0.06 },
        { code: "Potato___healthy", confidence: 0.02 },
      ],
    },
    "potato"
  ),
  { kind: "disease", level: "strong" }
);

// 6. disease — possible match (0.80–0.89 when crop_match >= 0.60)
assert.deepEqual(
  getScanVerdict(
    {
      crop: "tomato",
      status: "accept",
      crop_match: 0.85,
      top3: [
        { code: "Tomato___Early_blight", confidence: 0.84 },
        { code: "Tomato___Late_blight", confidence: 0.1 },
        { code: "Tomato___Septoria_leaf_spot", confidence: 0.06 },
      ],
    },
    "tomato"
  ),
  { kind: "disease", level: "possible" }
);

// 7a. disease — not sure when confidence < 0.70
assert.deepEqual(
  getScanVerdict(
    {
      crop: "tomato",
      status: "accept",
      crop_match: 0.85,
      top3: [{ code: "Tomato___Bacterial_spot", confidence: 0.65 }],
    },
    "tomato"
  ),
  { kind: "disease", level: "not_sure" }
);

// 7b. disease — not sure when 0.70 <= confidence < 0.80 (uncertain by MIN_CONFIDENCE = 0.80)
assert.deepEqual(
  getScanVerdict(
    {
      crop: "tomato",
      status: "accept",
      crop_match: 0.85,
      top3: [{ code: "Tomato___Bacterial_spot", confidence: 0.75 }],
    },
    "tomato"
  ),
  { kind: "disease", level: "not_sure" }
);

// 7c. disease — not sure when crop_match < 0.60 even if confidence >= 0.90
assert.deepEqual(
  getScanVerdict(
    {
      crop: "potato",
      status: "accept",
      crop_match: 0.45,
      top3: [{ code: "Potato___Late_blight", confidence: 0.95 }],
    },
    "potato"
  ),
  { kind: "disease", level: "not_sure" }
);

// 8. missing or unknown status treated as accept
assert.deepEqual(
  getScanVerdict(
    {
      crop: "potato",
      status: undefined,
      crop_match: 0.9,
      top3: [{ code: "Potato___Early_blight", confidence: 0.91 }],
    },
    "potato"
  ),
  { kind: "disease", level: "strong" }
);

assert.deepEqual(
  getScanVerdict({
    crop: "potato",
    status: "legacy_unknown_status",
    crop_match: 0.9,
    top3: [{ code: "Potato___healthy", confidence: 0.85 }],
  }),
  { kind: "healthy", level: "possible" }
);

// 9. missing top3 falls back to needs_expert
assert.deepEqual(
  getScanVerdict({
    crop: "maize",
    status: "accept",
    crop_match: 0.9,
    top3: [],
  }),
  { kind: "needs_expert", level: null }
);

console.log("Scan verdict tests passed.");
