export const MIN_CONFIDENCE = 0.80;
export const MIN_CROP_MATCH = 0.60;

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const MAX_IMAGE_DIMENSION = 1024;
export const JPEG_QUALITY = 0.9;
export const PREDICT_TIMEOUT_MS = 60_000;

export type ScanCrop = "potato" | "tomato" | "maize";
export const PREDICT_STATUSES = [
  "not_leaf",
  "accept",
  "needs_expert",
] as const;
export type PredictStatus = (typeof PREDICT_STATUSES)[number];

export interface PredictionItem {
  code: string;
  confidence: number;
}

export interface PredictResponse {
  crop: string;
  status: PredictStatus;
  in_distribution?: boolean;
  crop_match: number;
  predicted_crop?: ScanCrop;
  crop_mismatch?: boolean;
  similarity?: number;
  other_prob?: number;
  green_share?: number;
  top3: PredictionItem[];
}

export function isScanCrop(value: unknown): value is ScanCrop {
  return value === "potato" || value === "tomato" || value === "maize";
}

// Older ML service versions omit `status`; treat missing/unknown values as "accept".
export function normalizePredictStatus(value: unknown): PredictStatus {
  if (value === "not_leaf" || value === "accept" || value === "needs_expert") {
    return value;
  }
  return "accept";
}

export function isHealthyPrediction(code: string): boolean {
  return code.toLowerCase().endsWith("healthy");
}

export function isUncertainPrediction(result: PredictResponse): boolean {
  const top1 = result.top3[0];
  if (!top1) {
    return true;
  }
  return top1.confidence < MIN_CONFIDENCE || result.crop_match < MIN_CROP_MATCH;
}

export function canAskExpert(result: PredictResponse): boolean {
  return (
    result.status === "not_leaf" ||
    result.status === "needs_expert" ||
    result.crop_mismatch === true ||
    isUncertainPrediction(result)
  );
}
