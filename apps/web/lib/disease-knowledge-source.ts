import { z } from "zod";
import { DISEASE_NAMES } from "@/lib/disease-names";

export interface DiseaseKnowledgeFields {
  nameEn: string;
  nameNe: string;
  symptomsEn: string;
  symptomsNe: string;
  causeEn: string;
  causeNe: string;
  preventionEn: string;
  preventionNe: string;
  treatmentEn: string;
  treatmentNe: string;
}

export interface DiseaseReference {
  title: string;
  publisher: string;
  year?: number;
  url?: string;
}

export interface DiseaseKnowledgeSeed {
  code: string;
  fields: DiseaseKnowledgeFields;
  reviewedBy: string;
  references: DiseaseReference[];
}

const diseaseCodeSchema = z.enum(
  Object.keys(DISEASE_NAMES) as [string, ...string[]]
);

function isHttpUrl(value: string): boolean {
  try {
    const protocol = new URL(value).protocol;
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}

export const diseaseReferenceSchema = z
  .object({
    title: z.string().refine((value) => value.trim().length > 0),
    publisher: z.string().refine((value) => value.trim().length > 0),
    year: z.number().int().positive().max(9999).optional(),
    url: z.preprocess(
      (value) => (value === "" ? undefined : value),
      z.string().url().refine(isHttpUrl).optional()
    ),
  })
  .strict();

export const diseaseReferencesSchema = z
  .array(diseaseReferenceSchema)
  .max(5);

export const diseaseKnowledgeFieldsSchema = z
  .object({
    nameEn: z.string(),
    nameNe: z.string(),
    symptomsEn: z.string(),
    symptomsNe: z.string(),
    causeEn: z.string(),
    causeNe: z.string(),
    preventionEn: z.string(),
    preventionNe: z.string(),
    treatmentEn: z.string(),
    treatmentNe: z.string(),
  })
  .strict();

export const diseaseKnowledgeUpdateSchema = z
  .object({
    fields: diseaseKnowledgeFieldsSchema,
    reviewedBy: z.string(),
    references: diseaseReferencesSchema,
    verified: z.boolean(),
  })
  .strict();

const sourceEntrySchema = z
  .object({
    code: diseaseCodeSchema,
    fields: diseaseKnowledgeFieldsSchema,
    reviewedBy: z.string(),
    references: z.array(diseaseReferenceSchema).max(5),
  })
  .strict();

const SOURCE_FIELD_KEYS: Record<string, keyof DiseaseKnowledgeFields | "reviewedBy"> = {
  name_en: "nameEn",
  name_ne: "nameNe",
  symptoms_en: "symptomsEn",
  symptoms_ne: "symptomsNe",
  cause_en: "causeEn",
  cause_ne: "causeNe",
  prevention_en: "preventionEn",
  prevention_ne: "preventionNe",
  treatment_en: "treatmentEn",
  treatment_ne: "treatmentNe",
  reviewed_by: "reviewedBy",
};

export function emptyDiseaseKnowledgeSeed(code: string): DiseaseKnowledgeSeed {
  return {
    code,
    fields: {
      nameEn: "",
      nameNe: "",
      symptomsEn: "",
      symptomsNe: "",
      causeEn: "",
      causeNe: "",
      preventionEn: "",
      preventionNe: "",
      treatmentEn: "",
      treatmentNe: "",
    },
    reviewedBy: "",
    references: [],
  };
}

function parseReference(value: string, lineNumber: number): DiseaseReference {
  const parts = value.split("|").map((part) => part.trim());
  if (parts.length !== 4) {
    throw new Error(`Invalid reference fields on line ${lineNumber}.`);
  }
  const [title, publisher, yearText, url] = parts;
  if (!title || !publisher || !yearText || !url) {
    throw new Error(`Invalid reference fields on line ${lineNumber}.`);
  }

  const input: Record<string, string | number> = { title, publisher, url };
  if (yearText.toLowerCase() !== "n.d.") {
    if (!/^\d{4}$/.test(yearText)) {
      throw new Error(`Invalid reference year on line ${lineNumber}.`);
    }
    input.year = Number(yearText);
  }

  const parsed = diseaseReferenceSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(`Invalid reference on line ${lineNumber}.`);
  }
  return parsed.data;
}

export function parseDiseaseKnowledgeSource(
  source: string
): DiseaseKnowledgeSeed[] {
  const headings = [...source.matchAll(/^##\s*(.*?)\s*$/gm)];
  const seenCodes = new Set<string>();

  return headings.map((heading, index) => {
    const code = heading[1] ?? "";
    const parsedCode = diseaseCodeSchema.safeParse(code);
    if (!parsedCode.success) {
      throw new Error(`Invalid disease code in heading ${index + 1}.`);
    }
    if (seenCodes.has(code)) {
      throw new Error(`Duplicate disease code in source: ${code}.`);
    }
    seenCodes.add(code);

    const start = (heading.index ?? 0) + heading[0].length;
    const nextHeading = headings[index + 1];
    const end = nextHeading?.index ?? source.length;
    const entry = emptyDiseaseKnowledgeSeed(code);
    const references = new Map<number, DiseaseReference>();
    const seenFields = new Set<string>();
    const section = source.slice(start, end);
    const lines = section.split(/\r?\n/);

    for (let offset = 0; offset < lines.length; offset += 1) {
      const line = lines[offset] ?? "";
      const content = line.replace(/^\s*-\s*/, "");
      if (!content.trim()) {
        continue;
      }
      const separator = content.indexOf(":");
      if (separator < 1) {
        throw new Error(`Invalid source field on line ${offset + 1}.`);
      }
      const key = content.slice(0, separator).trim();
      const rawValue = content.slice(separator + 1);
      const value = rawValue.startsWith(" ") ? rawValue.slice(1) : rawValue;
      const referenceMatch = /^reference_(\d+)$/.exec(key);

      if (referenceMatch) {
        const referenceIndex = Number(referenceMatch[1]);
        if (referenceIndex < 1 || referenceIndex > 5) {
          throw new Error(`Invalid reference number on line ${offset + 1}.`);
        }
        if (references.has(referenceIndex)) {
          throw new Error(`Duplicate reference on line ${offset + 1}.`);
        }
        if (value.trim()) {
          references.set(
            referenceIndex,
            parseReference(value, offset + 1)
          );
        }
        continue;
      }

      if (seenFields.has(key)) {
        throw new Error(`Duplicate source field on line ${offset + 1}.`);
      }
      seenFields.add(key);
      const fieldKey = SOURCE_FIELD_KEYS[key];
      if (!fieldKey) {
        throw new Error(`Unknown source field on line ${offset + 1}.`);
      }
      if (fieldKey === "reviewedBy") {
        entry.reviewedBy = value;
      } else {
        entry.fields[fieldKey] = value;
      }
    }

    entry.references = [...references.entries()]
      .sort(([left], [right]) => left - right)
      .map(([, reference]) => reference);
    return sourceEntrySchema.parse(entry);
  });
}

export type DiseaseSeedUpsertPlan =
  | { action: "skip-verified" }
  | {
      action: "upsert";
      data: DiseaseKnowledgeSeed & { verified: false; verifiedAt: null };
    };

export function planDiseaseKnowledgeUpsert(
  incoming: DiseaseKnowledgeSeed,
  existing: { verified: boolean } | null
): DiseaseSeedUpsertPlan {
  if (existing?.verified) {
    return { action: "skip-verified" };
  }
  return {
    action: "upsert",
    data: { ...incoming, verified: false, verifiedAt: null },
  };
}
