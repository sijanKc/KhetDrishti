import { NextResponse } from "next/server";
import { Prisma } from "@/lib/generated/prisma/client";
import { writeAudit } from "@/lib/audit-stub";
import { getActiveSessionUser } from "@/lib/auth";
import {
  fertilizerNormUpdateSchema,
  fertilizerReferencesSchema,
  getFertilizerNorm,
  isFertilizerCrop,
  nextFertilizerVerifiedState,
} from "@/lib/fertilizer-norms";
import { prisma } from "@/lib/prisma";

export async function PUT(
  request: Request,
  context: { params: Promise<{ crop: string }> }
) {
  const admin = await getActiveSessionUser();
  if (!admin) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }
  if (admin.role !== "ADMIN") {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }

  const { crop } = await context.params;
  if (!isFertilizerCrop(crop)) {
    return NextResponse.json({ error: "Crop not found." }, { status: 404 });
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

  const parsed = fertilizerNormUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          "Check the norm values, verification requirements, and references.",
      },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const nextNumbers = {
    n_kg_per_ha: input.nKgPerHa,
    p2o5_kg_per_ha: input.p2o5KgPerHa,
    k2o_kg_per_ha: input.k2oKgPerHa,
    fym_t_per_ha: input.fymTPerHa,
  };

  try {
    await prisma.$transaction(async (transaction) => {
      const existing = await transaction.fertilizerNorm.findUnique({
        where: { crop },
      });
      const currentNumbers = existing
        ? {
            n_kg_per_ha: existing.nKgPerHa,
            p2o5_kg_per_ha: existing.p2o5KgPerHa,
            k2o_kg_per_ha: existing.k2oKgPerHa,
            fym_t_per_ha: existing.fymTPerHa,
            verified: existing.verified,
          }
        : null;
      const verified = nextFertilizerVerifiedState(
        currentNumbers,
        nextNumbers,
        input.verified
      );
      const references = fertilizerReferencesSchema.parse(input.references);
      const verifiedAt = verified
        ? existing?.verified
          ? existing.verifiedAt ?? new Date()
          : new Date()
        : null;
      const changedFields: string[] = [];

      if (!existing) {
        changedFields.push(
          "nKgPerHa",
          "p2o5KgPerHa",
          "k2oKgPerHa",
          "fymTPerHa",
          "applicationNote",
          "references",
          "reviewedBy",
          "verifiedNote",
          "verified",
          "verifiedAt",
          "updatedById"
        );
      } else {
        if (existing.nKgPerHa !== input.nKgPerHa) changedFields.push("nKgPerHa");
        if (existing.p2o5KgPerHa !== input.p2o5KgPerHa) {
          changedFields.push("p2o5KgPerHa");
        }
        if (existing.k2oKgPerHa !== input.k2oKgPerHa) {
          changedFields.push("k2oKgPerHa");
        }
        if (existing.fymTPerHa !== input.fymTPerHa) {
          changedFields.push("fymTPerHa");
        }
        if (existing.applicationNote !== input.applicationNote) {
          changedFields.push("applicationNote");
        }
        const existingReferences = fertilizerReferencesSchema.safeParse(
          existing.references
        );
        if (
          !existingReferences.success ||
          JSON.stringify(existingReferences.data) !==
            JSON.stringify(references)
        ) {
          changedFields.push("references");
        }
        if (existing.reviewedBy !== input.reviewedBy) {
          changedFields.push("reviewedBy");
        }
        if (existing.verifiedNote !== input.verifiedNote) {
          changedFields.push("verifiedNote");
        }
        if (existing.verified !== verified) changedFields.push("verified");
        if (existing.verifiedAt?.getTime() !== verifiedAt?.getTime()) {
          changedFields.push("verifiedAt");
        }
        if (existing.updatedById !== admin.id) {
          changedFields.push("updatedById");
        }
      }

      const updated =
        existing && changedFields.length === 0
          ? existing
          : await transaction.fertilizerNorm.upsert({
              where: { crop },
              create: {
                crop,
                nKgPerHa: input.nKgPerHa,
                p2o5KgPerHa: input.p2o5KgPerHa,
                k2oKgPerHa: input.k2oKgPerHa,
                fymTPerHa: input.fymTPerHa,
                applicationNote: input.applicationNote,
                references: references as Prisma.InputJsonValue,
                reviewedBy: input.reviewedBy,
                verified,
                verifiedNote: input.verifiedNote,
                verifiedAt,
                updatedById: admin.id,
              },
              update: {
                nKgPerHa: input.nKgPerHa,
                p2o5KgPerHa: input.p2o5KgPerHa,
                k2oKgPerHa: input.k2oKgPerHa,
                fymTPerHa: input.fymTPerHa,
                applicationNote: input.applicationNote,
                references: references as Prisma.InputJsonValue,
                reviewedBy: input.reviewedBy,
                verified,
                verifiedNote: input.verifiedNote,
                verifiedAt,
                updatedById: admin.id,
              },
            });

      if (changedFields.length > 0) {
        await writeAudit(
          {
            action: "NORM_UPDATED",
            actorId: admin.id,
            targetId: crop,
            meta: { fields: changedFields },
          },
          transaction
        );
      }
      if (
        (existing !== null && existing.verified !== verified) ||
        (existing === null && verified)
      ) {
        await writeAudit(
          {
            action: verified ? "NORM_VERIFIED" : "NORM_UNVERIFIED",
            actorId: admin.id,
            targetId: crop,
            meta: { fields: ["verified"] },
          },
          transaction
        );
      }
      return updated;
    });

    const norm = await getFertilizerNorm(crop);
    return NextResponse.json({ norm });
  } catch (error) {
    console.error("[admin:norms] Update failed.", {
      type: error instanceof Error ? error.name : typeof error,
    });
    return NextResponse.json(
      { error: "Unable to save this fertilizer norm right now." },
      { status: 500 }
    );
  }
}
