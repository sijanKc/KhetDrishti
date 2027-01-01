import {
  isHealthyPrediction,
  isUncertainPrediction,
  normalizePredictStatus,
  type PredictResponse,
  type ScanCrop,
} from "./scan-rules";

export type ScanVerdictKind =
  | "not_leaf"
  | "needs_expert"
  | "crop_mismatch"
  | "healthy"
  | "disease";

export type MatchLevel = "strong" | "possible" | "not_sure";

export interface ScanVerdict {
  kind: ScanVerdictKind;
  level: MatchLevel | null;
}

export type VerdictInput = Pick<
  PredictResponse,
  "crop" | "crop_match" | "predicted_crop" | "crop_mismatch" | "top3"
> & {
  status?: unknown;
};

export const STRONG_MATCH_THRESHOLD = 0.9;
export const POSSIBLE_MATCH_THRESHOLD = 0.7;

// Maps a prediction response to one plain verdict kind and optional match level.
// Preserves the existing status, crop mismatch, and uncertainty rules.
export function getScanVerdict(
  result: VerdictInput,
  selectedCrop?: ScanCrop
): ScanVerdict {
  const status = normalizePredictStatus(result.status);
  const normalized: PredictResponse = {
    ...result,
    status,
  };

  if (status === "not_leaf") {
    return { kind: "not_leaf", level: null };
  }

  if (status === "needs_expert") {
    return { kind: "needs_expert", level: null };
  }

  const chosenCrop = selectedCrop ?? result.crop;
  const hasOtherPredictedCrop = Boolean(
    result.predicted_crop && result.predicted_crop !== chosenCrop
  );

  if (result.crop_mismatch === true) {
    return hasOtherPredictedCrop
      ? { kind: "crop_mismatch", level: null }
      : { kind: "needs_expert", level: null };
  }

  const top1 = result.top3[0];
  if (!top1) {
    return { kind: "needs_expert", level: null };
  }

  const uncertain = isUncertainPrediction(normalized);
  const level: MatchLevel =
    uncertain || top1.confidence < POSSIBLE_MATCH_THRESHOLD
      ? "not_sure"
      : top1.confidence >= STRONG_MATCH_THRESHOLD
        ? "strong"
        : "possible";

  if (isHealthyPrediction(top1.code)) {
    return { kind: "healthy", level };
  }

  return { kind: "disease", level };
}
