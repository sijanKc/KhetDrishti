import type {
  DiseaseKnowledgeFields,
  DiseaseReference,
} from "@/lib/disease-knowledge-source";

export type DiseaseInfoLevel = "VERIFIED" | "SOURCED" | "NONE";

export function hasDiseaseKnowledgeContent(
  fields: Pick<
    DiseaseKnowledgeFields,
    | "symptomsEn"
    | "symptomsNe"
    | "causeEn"
    | "causeNe"
    | "preventionEn"
    | "preventionNe"
    | "treatmentEn"
    | "treatmentNe"
  >
): boolean {
  return [
    fields.symptomsEn,
    fields.symptomsNe,
    fields.causeEn,
    fields.causeNe,
    fields.preventionEn,
    fields.preventionNe,
    fields.treatmentEn,
    fields.treatmentNe,
  ].some((value) => value.trim().length > 0);
}

export function canVerifyDiseaseInfo(
  fields: DiseaseKnowledgeFields,
  references: DiseaseReference[]
): boolean {
  const hasSymptoms =
    fields.symptomsEn.trim().length > 0 ||
    fields.symptomsNe.trim().length > 0;
  const hasTreatment =
    fields.treatmentEn.trim().length > 0 ||
    fields.treatmentNe.trim().length > 0;
  return references.length > 0 && hasSymptoms && hasTreatment;
}

export function deriveDiseaseInfoLevel(input: {
  verified: boolean;
  fields: DiseaseKnowledgeFields;
  references: DiseaseReference[];
}): DiseaseInfoLevel {
  if (input.verified) {
    return "VERIFIED";
  }
  if (
    hasDiseaseKnowledgeContent(input.fields) &&
    input.references.length > 0
  ) {
    return "SOURCED";
  }
  return "NONE";
}
