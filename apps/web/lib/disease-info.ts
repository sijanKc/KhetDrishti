import { prisma } from "@/lib/prisma";
import {
  diseaseKnowledgeFieldsSchema,
  diseaseReferencesSchema,
  type DiseaseKnowledgeFields,
  type DiseaseReference,
} from "@/lib/disease-knowledge-source";
import {
  deriveDiseaseInfoLevel,
  type DiseaseInfoLevel,
} from "@/lib/disease-info-level";

export interface DiseaseInfoEntry {
  code: string;
  level: DiseaseInfoLevel;
  fields: DiseaseKnowledgeFields;
  references: DiseaseReference[];
  reviewedBy: string | null;
  verifiedAt: string | null;
}

export async function getDiseaseInfo(
  code: string
): Promise<DiseaseInfoEntry | null> {
  if (!code.trim()) {
    return null;
  }

  const row = await prisma.diseaseInfo.findUnique({ where: { code } });
  if (!row) {
    return null;
  }

  const fields = diseaseKnowledgeFieldsSchema.parse({
    nameEn: row.nameEn ?? "",
    nameNe: row.nameNe ?? "",
    symptomsEn: row.symptomsEn ?? "",
    symptomsNe: row.symptomsNe ?? "",
    causeEn: row.causeEn ?? "",
    causeNe: row.causeNe ?? "",
    preventionEn: row.preventionEn ?? "",
    preventionNe: row.preventionNe ?? "",
    treatmentEn: row.treatmentEn ?? "",
    treatmentNe: row.treatmentNe ?? "",
  });
  const parsedReferences = diseaseReferencesSchema.safeParse(row.references);
  const references = parsedReferences.success ? parsedReferences.data : [];

  return {
    code: row.code,
    level: deriveDiseaseInfoLevel({
      verified: row.verified,
      fields,
      references,
    }),
    fields,
    references,
    reviewedBy: row.reviewedBy,
    verifiedAt: row.verifiedAt?.toISOString() ?? null,
  };
}
