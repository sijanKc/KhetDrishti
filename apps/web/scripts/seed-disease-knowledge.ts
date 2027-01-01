import "dotenv/config";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma } from "../lib/generated/prisma/client";
import { PrismaClient } from "../lib/generated/prisma/client";
import {
  parseDiseaseKnowledgeSource,
  planDiseaseKnowledgeUpsert,
  diseaseKnowledgeFieldsSchema,
  diseaseReferencesSchema,
} from "../lib/disease-knowledge-source";
import { deriveDiseaseInfoLevel } from "../lib/disease-info-level";

const connectionString = process.env.DATABASE_URL ?? process.env.DIRECT_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL or DIRECT_URL must be configured.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main() {
  const sourcePath = resolve(
    __dirname,
    "../../../docs/disease-knowledge-source.md"
  );
  const source = await readFile(sourcePath, "utf8");
  const rows = parseDiseaseKnowledgeSource(source);

  for (const row of rows) {
    const existing = await prisma.diseaseInfo.findUnique({
      where: { code: row.code },
      select: { verified: true },
    });
    const plan = planDiseaseKnowledgeUpsert(row, existing);

    if (plan.action === "skip-verified") {
      console.warn(`[seed-knowledge] Preserving VERIFIED row ${row.code}.`);
      continue;
    }

    const references: Prisma.InputJsonArray = plan.data.references.map(
      (reference) => {
        const jsonReference: Prisma.InputJsonObject = {
          title: reference.title,
          publisher: reference.publisher,
          ...(reference.year !== undefined ? { year: reference.year } : {}),
          ...(reference.url !== undefined ? { url: reference.url } : {}),
        };
        return jsonReference;
      }
    );
    const data = {
      ...plan.data.fields,
      reviewedBy: plan.data.reviewedBy,
      references,
      verified: plan.data.verified,
      verifiedAt: plan.data.verifiedAt,
    };

    await prisma.diseaseInfo.upsert({
      where: { code: row.code },
      create: {
        code: plan.data.code,
        ...data,
      },
      update: data,
    });
  }

  const databaseRows = await prisma.diseaseInfo.findMany({
    where: { code: { in: rows.map(({ code }) => code) } },
    select: {
      code: true,
      nameEn: true,
      nameNe: true,
      symptomsEn: true,
      symptomsNe: true,
      causeEn: true,
      causeNe: true,
      preventionEn: true,
      preventionNe: true,
      treatmentEn: true,
      treatmentNe: true,
      reviewedBy: true,
      references: true,
      verified: true,
    },
  });
  const databaseRowsByCode = new Map(
    databaseRows.map((row) => [row.code, row])
  );
  const report = rows.map(({ code }) => {
    const row = databaseRowsByCode.get(code);
    const fields = diseaseKnowledgeFieldsSchema.parse({
      nameEn: row?.nameEn ?? "",
      nameNe: row?.nameNe ?? "",
      symptomsEn: row?.symptomsEn ?? "",
      symptomsNe: row?.symptomsNe ?? "",
      causeEn: row?.causeEn ?? "",
      causeNe: row?.causeNe ?? "",
      preventionEn: row?.preventionEn ?? "",
      preventionNe: row?.preventionNe ?? "",
      treatmentEn: row?.treatmentEn ?? "",
      treatmentNe: row?.treatmentNe ?? "",
    });
    const parsedReferences = diseaseReferencesSchema.safeParse(
      row?.references
    );
    const references = parsedReferences.success ? parsedReferences.data : [];
    return {
      code,
      filledFields:
        Object.values(fields).filter(
          (value) => value.trim().length > 0
        ).length + Number((row?.reviewedBy ?? "").trim().length > 0),
      references: references.length,
      level: deriveDiseaseInfoLevel({
        verified: row?.verified ?? false,
        fields,
        references,
      }),
    };
  });
  console.table(report);
}

main()
  .catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(
      "[seed-knowledge] Seed failed.",
      message.split(connectionString).join("[redacted]")
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
