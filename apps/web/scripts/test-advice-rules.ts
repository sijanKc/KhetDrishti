import assert from "node:assert/strict";
import {
  canShowTreatmentAdvice,
  extractSafeSourceSegments,
  getTreatmentVisibility,
  resolveDiseaseInfoState,
  resolveLocalizedField,
} from "../lib/advice-rules";
import { emptyDiseaseKnowledgeSeed } from "../lib/disease-knowledge-source";
import type { DiseaseInfoEntry } from "../lib/disease-info";
import { deriveDiseaseInfoLevel } from "../lib/disease-info-level";

// TEST FIXTURE ONLY — placeholder strings, not real medical advice.
const VERIFIED_FIXTURE: DiseaseInfoEntry = {
  code: "Potato___Late_blight",
  level: "VERIFIED",
  fields: {
    nameEn: "Test name EN",
    nameNe: "",
    causeEn: "Test cause EN line 1\nLine 2",
    causeNe: "",
    symptomsEn: "Test symptom EN",
    symptomsNe: "परीक्षण लक्षण NE",
    treatmentEn: "",
    treatmentNe: "परीक्षण उपचार NE\nअर्को हरफ",
    preventionEn: "",
    preventionNe: "",
  },
  references: [
    {
      title: "Reference doc",
      publisher: "Example publisher",
      url: "https://example.org/guide?a=1",
    },
  ],
  reviewedBy: null,
  verifiedAt: "2026-12-20T00:00:00.000Z",
};

// 1. accept (disease, confident, no mismatch) -> eligible
assert.equal(
  getTreatmentVisibility({
    crop: "potato",
    status: "accept",
    crop_mismatch: false,
    crop_match: 0.92,
    top3: [{ code: "Potato___Late_blight", confidence: 0.91 }],
  }),
  "eligible"
);
assert.equal(
  canShowTreatmentAdvice({
    crop: "potato",
    status: "accept",
    crop_mismatch: false,
    crop_match: 0.92,
    top3: [{ code: "Potato___Late_blight", confidence: 0.91 }],
  }),
  true
);

// 2. needs_expert -> blocked_uncertain
assert.equal(
  getTreatmentVisibility({
    crop: "potato",
    status: "needs_expert",
    crop_match: 0.95,
    top3: [{ code: "Potato___Late_blight", confidence: 0.95 }],
  }),
  "blocked_uncertain"
);

// 3. not_leaf -> blocked_uncertain
assert.equal(
  getTreatmentVisibility({
    crop: "tomato",
    status: "not_leaf",
    crop_match: 0.95,
    top3: [{ code: "Tomato___Early_blight", confidence: 0.95 }],
  }),
  "blocked_uncertain"
);

// 4. crop_mismatch -> blocked_uncertain
assert.equal(
  getTreatmentVisibility({
    crop: "potato",
    status: "accept",
    crop_mismatch: true,
    crop_match: 0.85,
    top3: [{ code: "Tomato___Late_blight", confidence: 0.92 }],
  }),
  "blocked_uncertain"
);

// 5. uncertain (confidence below MIN_CONFIDENCE or crop_match below MIN_CROP_MATCH or explicit flag)
assert.equal(
  getTreatmentVisibility({
    crop: "potato",
    status: "accept",
    crop_match: 0.9,
    top3: [{ code: "Potato___Early_blight", confidence: 0.79 }],
  }),
  "blocked_uncertain"
);
assert.equal(
  getTreatmentVisibility({
    crop: "potato",
    status: "accept",
    crop_match: 0.55,
    top3: [{ code: "Potato___Early_blight", confidence: 0.96 }],
  }),
  "blocked_uncertain"
);
assert.equal(
  getTreatmentVisibility({
    crop: "potato",
    status: "accept",
    crop_match: 0.95,
    uncertain: true,
    top3: [{ code: "Potato___Early_blight", confidence: 0.95 }],
  }),
  "blocked_uncertain"
);

// 6. healthy -> never shows treatment advice
assert.equal(
  getTreatmentVisibility({
    crop: "maize",
    status: "accept",
    crop_match: 0.95,
    top3: [{ code: "Corn_(maize)___healthy", confidence: 0.95 }],
  }),
  "healthy"
);
assert.equal(
  canShowTreatmentAdvice({
    crop: "maize",
    status: "accept",
    crop_match: 0.95,
    top3: [{ code: "Corn_(maize)___healthy", confidence: 0.95 }],
  }),
  false
);

// 7. missing entry -> unavailable (missing)
assert.deepEqual(resolveDiseaseInfoState(null, "ne"), {
  available: false,
  reason: "missing",
});

// 8. unverified entry -> unavailable (unverified), text never leaked
assert.deepEqual(
  resolveDiseaseInfoState({ ...VERIFIED_FIXTURE, level: "NONE" }, "en"),
  {
    available: false,
    reason: "unverified",
  }
);

const emptyFields = emptyDiseaseKnowledgeSeed("Potato___Early_blight").fields;
const sourceReference = [{ title: "Reference", publisher: "Publisher" }];
assert.equal(
  deriveDiseaseInfoLevel({
    verified: true,
    fields: emptyFields,
    references: [],
  }),
  "VERIFIED"
);
assert.equal(
  deriveDiseaseInfoLevel({
    verified: false,
    fields: { ...emptyFields, treatmentEn: "TEST FIXTURE ONLY" },
    references: sourceReference,
  }),
  "SOURCED"
);
assert.equal(
  deriveDiseaseInfoLevel({
    verified: false,
    fields: { ...emptyFields, treatmentEn: "TEST FIXTURE ONLY" },
    references: [],
  }),
  "NONE"
);
assert.equal(
  deriveDiseaseInfoLevel({
    verified: false,
    fields: emptyFields,
    references: sourceReference,
  }),
  "NONE"
);
assert.deepEqual(
  resolveDiseaseInfoState(
    { ...VERIFIED_FIXTURE, references: [] },
    "en"
  ),
  { available: false, reason: "unverified" }
);

// 9. empty selected language falls back to the other language and preserves line breaks
assert.deepEqual(
  resolveLocalizedField("Test cause EN line 1\nLine 2", "   ", "ne"),
  { text: "Test cause EN line 1\nLine 2", fallbackLang: "en" }
);
assert.deepEqual(
  resolveLocalizedField(null, "परीक्षण उपचार NE\nअर्को हरफ", "en"),
  { text: "परीक्षण उपचार NE\nअर्को हरफ", fallbackLang: "ne" }
);
assert.deepEqual(resolveLocalizedField("", "  ", "en"), {
  text: null,
  fallbackLang: null,
});

const resolvedNe = resolveDiseaseInfoState(VERIFIED_FIXTURE, "ne");
assert.equal(resolvedNe.available, true);
if (resolvedNe.available) {
  assert.deepEqual(resolvedNe.blocks.cause, {
    text: "Test cause EN line 1\nLine 2",
    fallbackLang: "en",
  });
  assert.deepEqual(resolvedNe.blocks.name, {
    text: "Test name EN",
    fallbackLang: "en",
  });
  assert.deepEqual(resolvedNe.blocks.symptoms, {
    text: "परीक्षण लक्षण NE",
    fallbackLang: null,
  });
  assert.deepEqual(resolvedNe.blocks.treatment, {
    text: "परीक्षण उपचार NE\nअर्को हरफ",
    fallbackLang: null,
  });
  assert.deepEqual(resolvedNe.blocks.prevention, {
    text: null,
    fallbackLang: null,
  });
}

// 10. safe source URL extraction (valid http/https only, never HTML/javascript)
assert.deepEqual(
  extractSafeSourceSegments("Reference doc (https://example.org/guide?a=1)."),
  [
    { type: "text", value: "Reference doc (" },
    { type: "url", value: "https://example.org/guide?a=1" },
    { type: "text", value: ")." },
  ]
);
assert.deepEqual(
  extractSafeSourceSegments("<script>alert(1)</script> javascript:alert(2)"),
  [{ type: "text", value: "<script>alert(1)</script> javascript:alert(2)" }]
);

console.log("Advice rules tests passed.");
