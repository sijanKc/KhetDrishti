import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { DISEASE_NAMES } from "../lib/disease-names";
import {
  parseDiseaseKnowledgeSource,
  planDiseaseKnowledgeUpsert,
} from "../lib/disease-knowledge-source";
import { deriveDiseaseInfoLevel } from "../lib/disease-info-level";

const sourcePath = resolve(
  __dirname,
  "../../../docs/disease-knowledge-source.md"
);
const source = readFileSync(sourcePath, "utf8");
const entries = parseDiseaseKnowledgeSource(source);
const expectedCodes = [
  "Potato___Early_blight",
  "Potato___Late_blight",
  "Tomato___Bacterial_spot",
  "Tomato___Early_blight",
  "Tomato___Late_blight",
  "Tomato___Leaf_Mold",
  "Tomato___Septoria_leaf_spot",
  "Tomato___Spider_mites Two-spotted_spider_mite",
  "Tomato___Target_Spot",
  "Tomato___Tomato_Yellow_Leaf_Curl_Virus",
  "Tomato___Tomato_mosaic_virus",
  "Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot",
  "Corn_(maize)___Common_rust_",
  "Corn_(maize)___Northern_Leaf_Blight",
];
assert.equal(entries.length, expectedCodes.length);
assert.deepEqual(
  entries.map(({ code }) => code),
  expectedCodes
);

assert.throws(() => parseDiseaseKnowledgeSource("##\n"), /Invalid disease code/);
assert.throws(
  () => parseDiseaseKnowledgeSource("## Unknown___disease\n"),
  /Invalid disease code/
);
assert.throws(
  () =>
    parseDiseaseKnowledgeSource(
      "## Potato___Early_blight\n- reference_1: Guide | Publisher | 2024 | javascript:alert(1)\n"
    ),
  /Invalid reference/
);
assert.throws(
  () =>
    parseDiseaseKnowledgeSource(
      "## Potato___Early_blight\n- reference_1: Guide | 2024 | https://example.org/guide\n"
    ),
  /Invalid reference fields/
);
assert.throws(
  () =>
    parseDiseaseKnowledgeSource(
      "## Potato___Early_blight\n- reference_1: Guide | Publisher | 2020, revised 2023 | https://example.org/guide\n"
    ),
  /Invalid reference year/
);

for (const entry of entries) {
  assert.ok(entry.fields.nameEn.trim());
  assert.ok(entry.fields.nameNe.trim());
  assert.ok(entry.fields.symptomsEn.trim(), `${entry.code} symptoms missing`);
  assert.ok(entry.fields.causeEn.trim(), `${entry.code} cause missing`);
  assert.ok(entry.fields.preventionEn.trim(), `${entry.code} prevention missing`);
  assert.ok(entry.fields.treatmentEn.trim(), `${entry.code} treatment missing`);
  assert.equal(entry.fields.symptomsNe, "");
  assert.equal(entry.fields.causeNe, "");
  assert.equal(entry.fields.preventionNe, "");
  assert.equal(entry.fields.treatmentNe, "");
  assert.equal(entry.reviewedBy, "");
  assert.ok(entry.references.length > 0);
  assert.ok(
    entry.references.every(
      (reference) =>
        reference.title.trim() &&
        reference.publisher.trim() &&
        reference.url?.startsWith("https://")
    ),
    `${entry.code} has an invalid reference`
  );
}

const withReference = parseDiseaseKnowledgeSource(
  "## Potato___Early_blight\n- reference_1: Guide | Publisher | 2024 | https://example.org/guide\n"
);
assert.deepEqual(withReference[0]?.references, [
  {
    title: "Guide",
    publisher: "Publisher",
    year: 2024,
    url: "https://example.org/guide",
  },
]);
const undatedReference = parseDiseaseKnowledgeSource(
  "## Potato___Early_blight\n- reference_1: Guide | Publisher | n.d. | https://example.org/guide\n"
);
assert.deepEqual(undatedReference[0]?.references, [
  {
    title: "Guide",
    publisher: "Publisher",
    url: "https://example.org/guide",
  },
]);

const allCodes = Object.keys(DISEASE_NAMES);
assert.equal(allCodes.length, 17);
const entriesByCode = new Map(entries.map((entry) => [entry.code, entry]));
assert.ok(
  allCodes.every(
    (code) => entriesByCode.has(code) || code.endsWith("healthy")
  )
);
assert.equal(entries.length, expectedCodes.length);
assert.ok(
  entries.every(
    (row) =>
      deriveDiseaseInfoLevel({
        verified: false,
        fields: row.fields,
        references: row.references,
      }) === "SOURCED"
    )
);

const firstPlan = planDiseaseKnowledgeUpsert(entries[0]!, null);
assert.equal(firstPlan.action, "upsert");
if (firstPlan.action === "upsert") {
  const secondPlan = planDiseaseKnowledgeUpsert(firstPlan.data, {
    verified: firstPlan.data.verified,
  });
  assert.deepEqual(secondPlan, firstPlan);
}
assert.deepEqual(
  planDiseaseKnowledgeUpsert(entries[0]!, { verified: true }),
  { action: "skip-verified" }
);

console.log("Disease knowledge parser and seed checks passed.");
