import { DISEASE_NAMES } from "@/lib/disease-names";
import type { PredictionItem } from "@/lib/scan-rules";

export function parseModelTop3(value: unknown): PredictionItem[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const predictions: PredictionItem[] = [];
  for (const item of value) {
    if (
      typeof item !== "object" ||
      item === null ||
      Array.isArray(item) ||
      !("code" in item) ||
      typeof item.code !== "string" ||
      !Object.hasOwn(DISEASE_NAMES, item.code) ||
      !("confidence" in item) ||
      typeof item.confidence !== "number" ||
      !Number.isFinite(item.confidence) ||
      item.confidence < 0 ||
      item.confidence > 1
    ) {
      continue;
    }
    predictions.push({ code: item.code, confidence: item.confidence });
  }
  return predictions.slice(0, 3);
}

export function getCropLabel(
  crop: string,
  crops: { potato: { name: string }; tomato: { name: string }; maize: { name: string } }
): string {
  if (crop === "potato" || crop === "tomato" || crop === "maize") {
    return crops[crop].name;
  }
  return crop;
}

export function getFirstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? "";
}
