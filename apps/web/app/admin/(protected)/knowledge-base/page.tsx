import { Suspense } from "react";
import type { Metadata } from "next";
import {
  KnowledgeBaseEditor,
  KnowledgeBaseLoading,
  type KnowledgeBaseRow,
} from "@/components/admin/KnowledgeBaseEditor";
import { requireAdminUser } from "@/lib/auth";
import {
  diseaseKnowledgeFieldsSchema,
  diseaseReferencesSchema,
  emptyDiseaseKnowledgeSeed,
} from "@/lib/disease-knowledge-source";
import { DISEASE_NAMES } from "@/lib/disease-names";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Knowledge base — KhetDrishti Admin",
};

async function KnowledgeBaseContent() {
  await requireAdminUser();
  let initialRows: KnowledgeBaseRow[] = [];
  let loadError = false;

  try {
    const databaseRows = await prisma.diseaseInfo.findMany();
    const databaseRowsByCode = new Map(
      databaseRows.map((row) => [row.code, row])
    );

    initialRows = Object.keys(DISEASE_NAMES).map((code) => {
      const databaseRow = databaseRowsByCode.get(code);
      const emptyRow = emptyDiseaseKnowledgeSeed(code);
      const fields = diseaseKnowledgeFieldsSchema.parse({
        nameEn: databaseRow?.nameEn ?? emptyRow.fields.nameEn,
        nameNe: databaseRow?.nameNe ?? emptyRow.fields.nameNe,
        symptomsEn: databaseRow?.symptomsEn ?? emptyRow.fields.symptomsEn,
        symptomsNe: databaseRow?.symptomsNe ?? emptyRow.fields.symptomsNe,
        causeEn: databaseRow?.causeEn ?? emptyRow.fields.causeEn,
        causeNe: databaseRow?.causeNe ?? emptyRow.fields.causeNe,
        preventionEn:
          databaseRow?.preventionEn ?? emptyRow.fields.preventionEn,
        preventionNe:
          databaseRow?.preventionNe ?? emptyRow.fields.preventionNe,
        treatmentEn:
          databaseRow?.treatmentEn ?? emptyRow.fields.treatmentEn,
        treatmentNe:
          databaseRow?.treatmentNe ?? emptyRow.fields.treatmentNe,
      });
      const parsedReferences = diseaseReferencesSchema.safeParse(
        databaseRow?.references
      );
      const references = parsedReferences.success
        ? parsedReferences.data
        : [];
      const verified = databaseRow?.verified ?? false;

      return {
        code,
        fields,
        references,
        reviewedBy: databaseRow?.reviewedBy ?? "",
        verified,
        verifiedAt: databaseRow?.verifiedAt?.toISOString() ?? null,
      };
    });
  } catch (error) {
    loadError = true;
    console.error("[admin:knowledge-base] Load failed.", {
      type: error instanceof Error ? error.name : typeof error,
    });
    initialRows = Object.keys(DISEASE_NAMES).map((code) => ({
      ...emptyDiseaseKnowledgeSeed(code),
      verified: false,
      verifiedAt: null,
    }));
  }

  return (
    <KnowledgeBaseEditor initialRows={initialRows} loadError={loadError} />
  );
}

export default function AdminKnowledgeBasePage() {
  return (
    <Suspense fallback={<KnowledgeBaseLoading />}>
      <KnowledgeBaseContent />
    </Suspense>
  );
}
