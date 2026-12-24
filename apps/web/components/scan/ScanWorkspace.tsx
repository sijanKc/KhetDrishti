"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, SearchCheck } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { CropPicker } from "@/components/scan/CropPicker";
import { PhotoPicker } from "@/components/scan/PhotoPicker";
import { ResultView, type SaveNoticeState } from "@/components/scan/ResultView";
import { resizeImageForUpload } from "@/lib/image-resize";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  PREDICT_TIMEOUT_MS,
  type PredictResponse,
  type ScanCrop,
} from "@/lib/scan-rules";
import { isUserRole, type UserRole } from "@/lib/roles";

type ScanStatus = "idle" | "loading" | "success" | "error";
type ValidationErrorKey = "invalidType" | "tooLarge";
type ApiErrorKey = "network" | "badRequest" | "server" | "timeout";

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
  const [saveState, setSaveState] = useState<SaveNoticeState>("idle");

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
    setApiError(null);
    setValidationError(null);
    setSelectedFile(null);
    setReviewPhoto(null);
    setReviewRole(undefined);
    updatePreview(null);
  }

  // Save scan result in the background for logged-in users; never blocks showing the result.
  async function persistScanIfLoggedIn(
    selectedCrop: ScanCrop,
    prediction: PredictResponse
  ) {
    try {
      const meResponse = await fetch("/api/me", { cache: "no-store" });
      if (!meResponse.ok) {
        setReviewRole(null);
        setSaveState("guest");
        return;
      }
      const meData = (await meResponse.json()) as {
        loggedIn?: boolean;
        role?: unknown;
      };
      if (!meData.loggedIn) {
        setReviewRole(null);
        setSaveState("guest");
        return;
      }
      setReviewRole(isUserRole(meData.role) ? meData.role : null);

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
      setSaveState("failed");
    }
  }

  async function handleCheck() {
    if (!crop || !selectedFile || status === "loading") {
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

    const controller = new AbortController();
    activeControllerRef.current = controller;
    let timedOut = false;

    const timeoutId = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, PREDICT_TIMEOUT_MS);

    try {
      const uploadFile = await resizeImageForUpload(selectedFile);
      setReviewPhoto(uploadFile);
      const formData = new FormData();
      formData.append("file", uploadFile, uploadFile.name);

      const endpoint = `${baseUrl}/predict?crop=${encodeURIComponent(crop)}`;
      const response = await fetch(endpoint, {
        method: "POST",
        body: formData,
        signal: controller.signal,
      });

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
        crop_match: data.crop_match,
        top3: data.top3,
      };
      setResult(normalizedResult);
      setSaveState("idle");
      setStatus("success");
      void persistScanIfLoggedIn(crop, normalizedResult);
    } catch {
      setStatus("error");
      setApiError(timedOut ? "timeout" : "network");
    } finally {
      window.clearTimeout(timeoutId);
      if (activeControllerRef.current === controller) {
        activeControllerRef.current = null;
      }
    }
  }

  const canCheck = Boolean(crop && selectedFile) && status !== "loading";

  return (
    <section className="px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-3xl">
        {/* Page title, prototype badge, and helper line */}
        <div className="mb-6">
          <span className="inline-block border-b-2 border-crimson pb-0.5 text-xs font-bold uppercase tracking-wide text-crimson">
            {st.prototypeBadge}
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            {st.title}
          </h1>
          <p className="mt-2 text-base text-stone-600">{st.subtitle}</p>
        </div>

        {/* Main card matching login/register card styling */}
        <div
          aria-live="polite"
          className="rounded-2xl border border-forest/15 bg-white p-5 shadow-xs sm:p-8"
        >
          {status === "success" && result && crop ? (
            <ResultView
              crop={crop}
              previewUrl={previewUrl}
              result={result}
              reviewPhoto={reviewPhoto}
              reviewRole={reviewRole}
              saveState={saveState}
              onScanAnother={handleScanAnother}
            />
          ) : (
            <div className="space-y-8">
              <CropPicker
                selectedCrop={crop}
                disabled={status === "loading"}
                onSelect={(nextCrop) => {
                  setCrop(nextCrop);
                  setApiError(null);
                }}
              />

              <PhotoPicker
                previewUrl={previewUrl}
                errorMessage={
                  validationError ? st.validation[validationError] : null
                }
                disabled={status === "loading"}
                onFilePicked={handleFilePicked}
                onRemove={handleRemovePhoto}
              />

              {status === "loading" && (
                <div
                  role="status"
                  className="flex items-center gap-3 rounded-xl border border-forest/20 bg-mint-soft px-4 py-3.5 text-sm font-medium text-forest sm:text-base"
                >
                  <Loader2 className="h-5 w-5 shrink-0 animate-spin" />
                  <span>{st.loadingText}</span>
                </div>
              )}

              {status === "error" && apiError && (
                <p
                  role="alert"
                  className="rounded-xl border-l-4 border-l-crimson bg-red-50 px-4 py-3.5 text-sm font-medium text-crimson sm:text-base"
                >
                  {st.errors[apiError]}
                </p>
              )}

              <button
                type="button"
                onClick={handleCheck}
                disabled={!canCheck}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-forest px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600"
              >
                <SearchCheck className="h-5 w-5 shrink-0" />
                <span>{st.checkBtn}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
