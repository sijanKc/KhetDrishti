"use client";

import { useEffect, useRef, useState } from "react";
import { SearchCheck } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { CropTiles } from "@/components/scan/CropTiles";
import { PhotoFrame } from "@/components/scan/PhotoFrame";
import { ResultView, type SaveNoticeState } from "@/components/scan/ResultView";
import { ScanningView } from "@/components/scan/ScanningView";
import { StepStrip, type ScanStepNumber } from "@/components/scan/StepStrip";
import { resizeImageForUpload } from "@/lib/image-resize";
import {
  ALLOWED_IMAGE_TYPES,
  isScanCrop,
  MAX_IMAGE_BYTES,
  normalizePredictStatus,
  PREDICT_TIMEOUT_MS,
  type PredictResponse,
  type ScanCrop,
} from "@/lib/scan-rules";
import { isUserRole, type UserRole } from "@/lib/roles";

type ScanStatus = "idle" | "loading" | "success" | "error";
type ValidationErrorKey = "invalidType" | "tooLarge";
type ApiErrorKey = "network" | "badRequest" | "server" | "timeout";

// Low-opacity inline SVG leaf-vein background pattern for the /scan header area.
function LeafVeinPattern() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full text-forest opacity-[0.06]"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern
          id="scan-leaf-veins"
          width="140"
          height="140"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 140 L140 0 M35 140 L140 35 M0 105 L105 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M20 120 Q45 95 70 110 M55 85 Q80 60 105 75 M90 50 Q115 25 135 40"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.9"
          />
          <path
            d="M50 90 Q35 65 50 40 M85 55 Q70 30 85 5"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.9"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#scan-leaf-veins)" />
    </svg>
  );
}

// Main interactive container for /scan: crop choice, photo upload, resize, /predict call, and result view.
export function ScanWorkspace() {
  const { t } = useLanguage();
  const st = t.scan;

  const [crop, setCrop] = useState<ScanCrop | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [reviewPhoto, setReviewPhoto] = useState<File | null>(null);
  const [reviewRole, setReviewRole] = useState<UserRole | null | undefined>(
    undefined
  );
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [status, setStatus] = useState<ScanStatus>("idle");
  const [validationError, setValidationError] =
    useState<ValidationErrorKey | null>(null);
  const [apiError, setApiError] = useState<ApiErrorKey | null>(null);
  const [result, setResult] = useState<PredictResponse | null>(null);
  const [attemptId, setAttemptId] = useState(0);
  const [saveState, setSaveState] = useState<SaveNoticeState>("idle");
  const [treatmentOpen, setTreatmentOpen] = useState(false);
  const [reportWrongInfoNote, setReportWrongInfoNote] = useState<string | null>(
    null
  );

  const activeControllerRef = useRef<AbortController | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  // Clean up object URL and any in-flight fetch on unmount.
  useEffect(() => {
    return () => {
      activeControllerRef.current?.abort();
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  function updatePreview(nextUrl: string | null) {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    previewUrlRef.current = nextUrl;
    setPreviewUrl(nextUrl);
  }

  function handleFilePicked(file: File) {
    setApiError(null);
    setReviewPhoto(null);

    const isAllowedType = (ALLOWED_IMAGE_TYPES as readonly string[]).includes(
      file.type
    );
    if (!isAllowedType) {
      setValidationError("invalidType");
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setValidationError("tooLarge");
      return;
    }

    setValidationError(null);
    setSelectedFile(file);
    updatePreview(URL.createObjectURL(file));
  }

  function handleRemovePhoto() {
    setSelectedFile(null);
    setReviewPhoto(null);
    setReviewRole(undefined);
    setValidationError(null);
    setApiError(null);
    updatePreview(null);
  }

  function handleScanAnother() {
    activeControllerRef.current?.abort();
    setStatus("idle");
    setResult(null);
    setSaveState("idle");
    setTreatmentOpen(false);
    setApiError(null);
    setValidationError(null);
    setSelectedFile(null);
    setReviewPhoto(null);
    setReviewRole(undefined);
    updatePreview(null);
  }

  // Always resolve account role so "Ask an expert" knows guest vs farmer; only save scan history when requested.
  async function resolveRoleAndMaybeSave(
    selectedCrop: ScanCrop,
    prediction: PredictResponse,
    shouldSave: boolean
  ) {
    try {
      const meResponse = await fetch("/api/me", { cache: "no-store" });
      if (!meResponse.ok) {
        setReviewRole(null);
        if (shouldSave) {
          setSaveState("guest");
        }
        return;
      }
      const meData = (await meResponse.json()) as {
        loggedIn?: boolean;
        role?: unknown;
      };
      if (!meData.loggedIn) {
        setReviewRole(null);
        if (shouldSave) {
          setSaveState("guest");
        }
        return;
      }
      setReviewRole(isUserRole(meData.role) ? meData.role : null);

      if (!shouldSave) {
        return;
      }

      const saveResponse = await fetch("/api/scans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crop: selectedCrop,
          cropMatch: prediction.crop_match,
          results: prediction.top3.slice(0, 3),
        }),
      });

      setSaveState(saveResponse.status === 201 ? "saved" : "failed");
    } catch {
      setReviewRole(null);
      if (shouldSave) {
        setSaveState("failed");
      }
    }
  }

  async function runCheck(targetCrop: ScanCrop, sourceFile: File) {
    if (status === "loading") {
      return;
    }

    const baseUrl = process.env.NEXT_PUBLIC_ML_URL?.trim().replace(/\/+$/, "");
    if (!baseUrl) {
      setStatus("error");
      setApiError("network");
      return;
    }

    setStatus("loading");
    setApiError(null);
    setResult(null);
    setSaveState("idle");
    setTreatmentOpen(false);

    const controller = new AbortController();
    activeControllerRef.current = controller;
    let timedOut = false;

    const timeoutId = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, PREDICT_TIMEOUT_MS);

    try {
      const uploadFile = await resizeImageForUpload(sourceFile);
      if (activeControllerRef.current !== controller) {
        return;
      }
      setReviewPhoto(uploadFile);
      const formData = new FormData();
      formData.append("file", uploadFile, uploadFile.name);

      const endpoint = `${baseUrl}/predict?crop=${encodeURIComponent(targetCrop)}`;
      const response = await fetch(endpoint, {
        method: "POST",
        body: formData,
        signal: controller.signal,
      });

      if (activeControllerRef.current !== controller) {
        return;
      }

      if (response.status === 400) {
        setStatus("error");
        setApiError("badRequest");
        return;
      }

      if (!response.ok) {
        setStatus("error");
        setApiError("server");
        return;
      }

      const data = (await response.json()) as Partial<PredictResponse>;
      if (
        !data ||
        typeof data.crop !== "string" ||
        typeof data.crop_match !== "number" ||
        !Array.isArray(data.top3)
      ) {
        setStatus("error");
        setApiError("server");
        return;
      }

      const normalizedResult: PredictResponse = {
        crop: data.crop,
        status: normalizePredictStatus(data.status),
        in_distribution:
          typeof data.in_distribution === "boolean"
            ? data.in_distribution
            : undefined,
        crop_match: data.crop_match,
        predicted_crop: isScanCrop(data.predicted_crop)
          ? data.predicted_crop
          : undefined,
        crop_mismatch: data.crop_mismatch === true,
        similarity:
          typeof data.similarity === "number" &&
          Number.isFinite(data.similarity)
            ? data.similarity
            : undefined,
        other_prob:
          typeof data.other_prob === "number" &&
          Number.isFinite(data.other_prob)
            ? data.other_prob
            : undefined,
        green_share:
          typeof data.green_share === "number" &&
          Number.isFinite(data.green_share)
            ? data.green_share
            : undefined,
        top3: data.top3,
      };
      const shouldSave =
        normalizedResult.status === "accept" && !normalizedResult.crop_mismatch;
      const reportNote = new URLSearchParams(window.location.search).get(
        "reportWrongInfo"
      );
      if (reportNote && reportNote.length <= 500) {
        setReportWrongInfoNote(reportNote);
      }
      setResult(normalizedResult);
      setAttemptId((current) => current + 1);
      setSaveState("idle");
      setReviewRole(undefined);
      setStatus("success");
      void resolveRoleAndMaybeSave(targetCrop, normalizedResult, shouldSave);
    } catch {
      if (activeControllerRef.current === controller) {
        setStatus("error");
        setApiError(timedOut ? "timeout" : "network");
      }
    } finally {
      window.clearTimeout(timeoutId);
      if (activeControllerRef.current === controller) {
        activeControllerRef.current = null;
      }
    }
  }

  function handleCheck() {
    if (!crop || !selectedFile || status === "loading") {
      return;
    }
    void runCheck(crop, selectedFile);
  }

  function handleCheckAsCrop(nextCrop: ScanCrop) {
    const fileToReuse = selectedFile ?? reviewPhoto;
    if (!fileToReuse || status === "loading") {
      return;
    }
    setCrop(nextCrop);
    void runCheck(nextCrop, fileToReuse);
  }

  const canCheck = Boolean(crop && selectedFile) && status !== "loading";
  const isResult = status === "success" && Boolean(result) && Boolean(crop);
  const currentStep: ScanStepNumber = isResult
    ? 3
    : crop
      ? 2
      : 1;

  return (
    <section className="relative overflow-hidden">
      {/* Low-opacity leaf-vein header band */}
      <div className="relative px-4 pt-7 pb-6 sm:px-6 sm:pt-10 sm:pb-8">
        <LeafVeinPattern />
        <div className="relative mx-auto max-w-2xl">
          <span className="inline-block border-b-2 border-crimson pb-0.5 text-xs font-bold uppercase tracking-wide text-crimson">
            {st.prototypeBadge}
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            {st.title}
          </h1>
          <p className="mt-2 text-base leading-relaxed text-stone-700">
            {st.subtitle}
          </p>
        </div>
      </div>

      {/* Main single-column workspace (widens on desktop when the treatment side panel is open) */}
      <div className="px-4 pb-12 sm:px-6 sm:pb-16">
        <div
          className={`mx-auto transition-[max-width] duration-200 ${
            isResult && treatmentOpen ? "max-w-5xl" : "max-w-2xl"
          }`}
        >
          <StepStrip
            currentStep={currentStep}
            hasCrop={Boolean(crop)}
            hasPhoto={Boolean(selectedFile)}
            isResult={isResult}
          />

          <div
            aria-live="polite"
            className="rounded-[20px] border border-forest/15 bg-white p-5 shadow-xs sm:p-8"
          >
            {isResult && result && crop ? (
              <ResultView
                key={attemptId}
                crop={crop}
                previewUrl={previewUrl}
                result={result}
                reviewPhoto={reviewPhoto}
                reviewRole={reviewRole}
                saveState={saveState}
                onScanAnother={handleScanAnother}
                onCheckAsCrop={handleCheckAsCrop}
                onTreatmentOpenChange={setTreatmentOpen}
                prefillExpertNote={reportWrongInfoNote}
              />
            ) : status === "loading" ? (
              <ScanningView previewUrl={previewUrl} />
            ) : (
              <div className="space-y-8">
                <CropTiles
                  selectedCrop={crop}
                  onSelect={(nextCrop) => {
                    setCrop(nextCrop);
                    setApiError(null);
                  }}
                />

                <PhotoFrame
                  previewUrl={previewUrl}
                  errorMessage={
                    validationError ? st.validation[validationError] : null
                  }
                  onFilePicked={handleFilePicked}
                  onRemove={handleRemovePhoto}
                />

                {status === "error" && apiError && (
                  <p
                    role="alert"
                    className="rounded-xl border-l-4 border-l-crimson bg-red-50 px-4 py-3.5 text-base font-medium text-crimson"
                  >
                    {st.errors[apiError]}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleCheck}
                  disabled={!canCheck}
                  className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-forest px-6 py-3.5 text-lg font-bold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600"
                >
                  <SearchCheck aria-hidden="true" className="h-5 w-5 shrink-0" />
                  <span>{st.checkBtn}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
