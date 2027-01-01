import type { Language } from "./i18n";
import type { DiseaseInfoEntry } from "./disease-info";
import type { DiseaseReference } from "./disease-knowledge-source";
import {
  isHealthyPrediction,
  isUncertainPrediction,
  normalizePredictStatus,
  type PredictResponse,
  type PredictionItem,
} from "./scan-rules";

export type TreatmentVisibility =
  | "eligible"
  | "healthy"
  | "blocked_uncertain";

export interface AdviceVisibilityInput {
  crop?: string;
  status?: unknown;
  crop_mismatch?: boolean;
  crop_match: number;
  top3: PredictionItem[];
  uncertain?: boolean;
}

export interface LocalizedTextResult {
  text: string | null;
  fallbackLang: Language | null;
}

export type DiseaseInfoState =
  | { available: false; reason: "missing" | "unverified" }
  | {
      available: true;
      blocks: {
        name: LocalizedTextResult;
        cause: LocalizedTextResult;
        symptoms: LocalizedTextResult;
        treatment: LocalizedTextResult;
        prevention: LocalizedTextResult;
      };
      level: "VERIFIED" | "SOURCED";
      references: DiseaseReference[];
      reviewedBy: string | null;
      verifiedAt: string | null;
    };

export type SourceSegment =
  | { type: "text"; value: string }
  | { type: "url"; value: string };

// Determines whether verified treatment advice may be displayed for a scan result.
// Strictly blocks not_leaf, needs_expert, crop_mismatch, uncertain, missing top1, and healthy results.
export function getTreatmentVisibility(
  input: AdviceVisibilityInput
): TreatmentVisibility {
  const status = normalizePredictStatus(input.status);
  if (status !== "accept") {
    return "blocked_uncertain";
  }

  if (input.crop_mismatch === true) {
    return "blocked_uncertain";
  }

  const top1 = input.top3[0];
  if (!top1) {
    return "blocked_uncertain";
  }

  const normalized: PredictResponse = {
    crop: input.crop ?? "",
    status,
    crop_match: input.crop_match,
    crop_mismatch: input.crop_mismatch,
    top3: input.top3,
  };

  if (input.uncertain === true || isUncertainPrediction(normalized)) {
    return "blocked_uncertain";
  }

  if (isHealthyPrediction(top1.code)) {
    return "healthy";
  }

  return "eligible";
}

export function canShowTreatmentAdvice(input: AdviceVisibilityInput): boolean {
  return getTreatmentVisibility(input) === "eligible";
}

// Returns the exact stored string for the selected language without rewriting or trimming content.
// Falls back to the other language only when the selected one is empty or whitespace-only.
export function resolveLocalizedField(
  en: string | null | undefined,
  ne: string | null | undefined,
  lang: Language
): LocalizedTextResult {
  const primary = lang === "ne" ? ne : en;
  const secondary = lang === "ne" ? en : ne;
  const secondaryLang: Language = lang === "ne" ? "en" : "ne";

  if (typeof primary === "string" && primary.trim().length > 0) {
    return { text: primary, fallbackLang: null };
  }

  if (typeof secondary === "string" && secondary.trim().length > 0) {
    return { text: secondary, fallbackLang: secondaryLang };
  }

  return { text: null, fallbackLang: null };
}

// Maps a referenced VERIFIED or SOURCED row to a safe UI display state.
export function resolveDiseaseInfoState(
  entry: DiseaseInfoEntry | null | undefined,
  lang: Language
): DiseaseInfoState {
  if (!entry) {
    return { available: false, reason: "missing" };
  }

  if (entry.level === "NONE" || entry.references.length === 0) {
    return { available: false, reason: "unverified" };
  }

  return {
    available: true,
    blocks: {
      name: resolveLocalizedField(
        entry.fields.nameEn,
        entry.fields.nameNe,
        lang
      ),
      cause: resolveLocalizedField(
        entry.fields.causeEn,
        entry.fields.causeNe,
        lang
      ),
      symptoms: resolveLocalizedField(
        entry.fields.symptomsEn,
        entry.fields.symptomsNe,
        lang
      ),
      treatment: resolveLocalizedField(
        entry.fields.treatmentEn,
        entry.fields.treatmentNe,
        lang
      ),
      prevention: resolveLocalizedField(
        entry.fields.preventionEn,
        entry.fields.preventionNe,
        lang
      ),
    },
    level: entry.level,
    references: entry.references,
    reviewedBy: entry.reviewedBy,
    verifiedAt: entry.verifiedAt ?? null,
  };
}

// Extracts valid http/https URLs from plain source text without parsing or rendering HTML.
export function extractSafeSourceSegments(raw: string): SourceSegment[] {
  const urlPattern = /https?:\/\/[^\s<>"]+/g;
  const segments: SourceSegment[] = [];
  let cursor = 0;

  for (const match of raw.matchAll(urlPattern)) {
    const start = match.index ?? 0;
    const rawCandidate = match[0];

    // Keep common trailing sentence punctuation outside the anchor URL.
    const trimmedCandidate = rawCandidate.replace(/[.,;:!?)\]]+$/, "");

    let isValidHttpUrl = false;
    try {
      const parsed = new URL(trimmedCandidate);
      isValidHttpUrl =
        parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      isValidHttpUrl = false;
    }

    if (!isValidHttpUrl) {
      continue;
    }

    if (start > cursor) {
      segments.push({ type: "text", value: raw.slice(cursor, start) });
    }

    segments.push({ type: "url", value: trimmedCandidate });
    cursor = start + trimmedCandidate.length;
  }

  if (cursor < raw.length) {
    segments.push({ type: "text", value: raw.slice(cursor) });
  }

  return segments.length > 0 ? segments : [{ type: "text", value: raw }];
}
