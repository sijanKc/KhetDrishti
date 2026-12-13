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

export interface PredictionItem {
  code: string;
  confidence: number;
}

export interface PredictResponse {
  crop: string;
  crop_match: number;
  top3: PredictionItem[];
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
