import { NextResponse } from "next/server";
import { Prisma } from "@/lib/generated/prisma/client";
import { writeAudit } from "@/lib/audit-stub";
import { getActiveSessionUser } from "@/lib/auth";
import {
  canVerifyDiseaseInfo,
  deriveDiseaseInfoLevel,
} from "@/lib/disease-info-level";
import {
  diseaseKnowledgeFieldsSchema,
  diseaseKnowledgeUpdateSchema,
  diseaseReferencesSchema,
} from "@/lib/disease-knowledge-source";
import { DISEASE_NAMES } from "@/lib/disease-names";
import { prisma } from "@/lib/prisma";

const fieldNames = [
  "nameEn",
  "nameNe",
  "symptomsEn",
  "symptomsNe",
  "causeEn",
  "causeNe",
  "preventionEn",
  "preventionNe",
  "treatmentEn",
  "treatmentNe",
] as const;

export async function PATCH(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const admin = await getActiveSessionUser();
  if (!admin) {
    return NextResponse.json(
      { error: "Please log in first." },
      { status: 401 }
    );
  }
  if (admin.role !== "ADMIN") {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }

  const { code } = await context.params;
  if (!Object.hasOwn(DISEASE_NAMES, code)) {
    return NextResponse.json({ error: "Disease not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }
  const parsed = diseaseKnowledgeUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the disease information and references." },
      { status: 400 }
    );
  }
  const fields = diseaseKnowledgeFieldsSchema.parse(parsed.data.fields);
  const references = diseaseReferencesSchema.parse(parsed.data.references);

  try {
    const existing = await prisma.diseaseInfo.findUnique({ where: { code } });
    if (!existing) {
      return NextResponse.json(
        { error: "Disease information has not been seeded." },
        { status: 404 }
      );
    }

    const currentFields = diseaseKnowledgeFieldsSchema.parse({
      nameEn: existing.nameEn ?? "",
      nameNe: existing.nameNe ?? "",
      symptomsEn: existing.symptomsEn ?? "",
      symptomsNe: existing.symptomsNe ?? "",
      causeEn: existing.causeEn ?? "",
      causeNe: existing.causeNe ?? "",
      preventionEn: existing.preventionEn ?? "",
      preventionNe: existing.preventionNe ?? "",
      treatmentEn: existing.treatmentEn ?? "",
      treatmentNe: existing.treatmentNe ?? "",
    });
    const currentReferencesResult = diseaseReferencesSchema.safeParse(
      existing.references
    );
    const currentReferences = currentReferencesResult.success
      ? currentReferencesResult.data
      : [];
    const changedFields: string[] = fieldNames.filter(
      (field) => currentFields[field] !== fields[field]
    );
    if (JSON.stringify(currentReferences) !== JSON.stringify(references)) {
      changedFields.push("references");
    }
    if (existing.reviewedBy !== parsed.data.reviewedBy) {
      changedFields.push("reviewedBy");
    }

    const textChanged = changedFields.length > 0;
    const nextVerified =
      existing.verified && textChanged ? false : parsed.data.verified;
    if (
      nextVerified &&
      !canVerifyDiseaseInfo(fields, references)
    ) {
      return NextResponse.json(
        {
          error:
            "Verification requires a reference, symptoms, and treatment text.",
        },
        { status: 400 }
      );
    }

    const nextVerifiedAt = nextVerified
      ? existing.verified
        ? existing.verifiedAt
        : new Date()
      : null;
    if (existing.verified !== nextVerified) {
      changedFields.push("verified");
    }
    if (
      existing.verifiedAt?.getTime() !== nextVerifiedAt?.getTime()
    ) {
      changedFields.push("verifiedAt");
    }

    const updated = await prisma.diseaseInfo.update({
      where: { code },
      data: {
        ...fields,
        reviewedBy: parsed.data.reviewedBy,
        references: references as Prisma.InputJsonValue,
        verified: nextVerified,
        verifiedAt: nextVerifiedAt,
      },
    });
    const level = deriveDiseaseInfoLevel({
      verified: updated.verified,
      fields,
      references,
    });

    if (changedFields.length > 0) {
      await writeAudit({
        action: "disease-info.updated",
        actorId: admin.id,
        targetId: code,
        meta: { fields: changedFields },
      });
      console.info("[audit:disease-info]", {
        code,
        fields: changedFields,
      });
    }

    return NextResponse.json({
      ok: true,
      entry: {
        code: updated.code,
        fields,
        reviewedBy: updated.reviewedBy,
        references,
        verified: updated.verified,
        verifiedAt: updated.verifiedAt?.toISOString() ?? null,
        level,
      },
    });
  } catch (error) {
    console.error("[admin:knowledge-base] Update failed.", {
      type: error instanceof Error ? error.name : typeof error,
    });
    return NextResponse.json(
      { error: "Unable to save disease information right now." },
      { status: 500 }
    );
  }
}
