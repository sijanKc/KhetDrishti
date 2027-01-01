"use client";

import { useState } from "react";
import Link from "next/link";
import { RefreshCw, RotateCcw } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { ActionRow } from "@/components/scan/ActionRow";
import { AskExpertPanel } from "@/components/scan/AskExpertPanel";
import { OtherPossibilities } from "@/components/scan/OtherPossibilities";
import { TreatmentPanel } from "@/components/scan/TreatmentPanel";
import { VerdictCard } from "@/components/scan/VerdictCard";
import { getTreatmentVisibility } from "@/lib/advice-rules";
import type { UserRole } from "@/lib/roles";
import type { PredictResponse, ScanCrop } from "@/lib/scan-rules";
import { getScanVerdict } from "@/lib/scan-verdict";
import { ScanFertilizerCard } from "@/components/fertilizer/ScanFertilizerCard";

export type SaveNoticeState = "idle" | "saved" | "failed" | "guest";

interface ResultViewProps {
  crop: ScanCrop;
  previewUrl: string | null;
  result: PredictResponse;
  reviewPhoto: File | null;
  reviewRole: UserRole | null | undefined;
  saveState: SaveNoticeState;
  onScanAnother: () => void;
  onCheckAsCrop: (nextCrop: ScanCrop) => void;
  onTreatmentOpenChange?: (open: boolean) => void;
  prefillExpertNote?: string | null;
}

// Displays ONE clear verdict card first, then collapsed runner-ups, actions,
// dedicated in-page treatment panel (side panel on desktop), fertilizer card,
// honesty note, save notice, and expert panel.
export function ResultView({
  crop,
  previewUrl,
  result,
  reviewPhoto,
  reviewRole,
  saveState,
  onScanAnother,
  onCheckAsCrop,
  onTreatmentOpenChange,
  prefillExpertNote,
}: ResultViewProps) {
  const { t } = useLanguage();
  const rt = t.scan.result;
  const verdict = getScanVerdict(result, crop);
  const visibility = getTreatmentVisibility({
    crop,
    status: result.status,
    crop_mismatch: result.crop_mismatch,
    crop_match: result.crop_match,
    top3: result.top3,
  });

  const [treatmentOpen, setTreatmentOpen] = useState(false);
  const [expertPrefill, setExpertPrefill] = useState<{
    key: number;
    note: string;
    open: boolean;
  }>(() => ({
    key: 0,
    note: prefillExpertNote ?? "",
    open: Boolean(prefillExpertNote),
  }));

  function updateTreatmentOpen(next: boolean) {
    setTreatmentOpen(next);
    onTreatmentOpenChange?.(next);
  }

  function scrollToElement(id: string) {
    const el = document.getElementById(id);
    if (!el) {
      return;
    }
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    const focusable = el.querySelector<HTMLElement>(
      "button:not([disabled]), a[href], summary"
    );
    focusable?.focus({ preventScroll: true });
  }

  function handleSeeTreatment() {
    const next = !treatmentOpen;
    updateTreatmentOpen(next);
    if (next) {
      window.requestAnimationFrame(() => scrollToElement("treatment-panel"));
    }
  }

  function handleReportWrongInfo(prefilledNote: string) {
    setExpertPrefill((prev) => ({
      key: prev.key + 1,
      note: prefilledNote,
      open: true,
    }));
    window.requestAnimationFrame(() => scrollToElement("ask-expert-section"));
  }

  // Gate verdicts: not_leaf, needs_expert, crop_mismatch
  if (
    verdict.kind === "not_leaf" ||
    verdict.kind === "needs_expert" ||
    verdict.kind === "crop_mismatch"
  ) {
    const predictedCrop =
      result.predicted_crop && result.predicted_crop !== crop
        ? result.predicted_crop
        : undefined;
    const predictedLabel = predictedCrop
      ? t.scan.crops[predictedCrop].name
      : "";

    const secondaryAction =
      verdict.kind === "crop_mismatch" && predictedCrop ? (
        <button
          type="button"
          onClick={() => onCheckAsCrop(predictedCrop)}
          disabled={!reviewPhoto}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-forest bg-white px-5 text-base font-semibold text-forest transition-colors hover:bg-mint/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          <RefreshCw aria-hidden="true" className="h-5 w-5 shrink-0" />
          <span>
            {rt.checkAsCropBtn.replace("{predicted}", predictedLabel)}
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={onScanAnother}
          className={
            verdict.kind === "not_leaf"
              ? "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-forest px-5 text-base font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest sm:w-auto"
              : "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-forest bg-white px-5 text-base font-semibold text-forest transition-colors hover:bg-mint/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest sm:w-auto"
          }
        >
          <RotateCcw aria-hidden="true" className="h-5 w-5 shrink-0" />
          <span>{rt.takeAnotherPhotoBtn}</span>
        </button>
      );

    const expertSlot = (
      <AskExpertPanel
        crop={crop}
        result={result}
        photo={reviewPhoto}
        role={reviewRole}
        uncertain={false}
        defaultNote={
          verdict.kind === "needs_expert" ? rt.needsExpertDefaultNote : ""
        }
        buttonLabel={
          verdict.kind === "needs_expert" ? rt.needsExpertAskBtn : undefined
        }
        hideSuggestion
        secondaryAction={secondaryAction}
      />
    );

    return (
      <div className="space-y-5">
        <VerdictCard
          crop={crop}
          previewUrl={previewUrl}
          result={result}
          verdict={verdict}
          expertSlot={expertSlot}
        />

        <p className="rounded-[20px] border border-stone-200 bg-stone-50 px-5 py-3.5 text-sm leading-relaxed text-stone-700">
          {rt.photosNotSaved}
        </p>
      </div>
    );
  }

  const top1 = result.top3[0];
  const isUncertain = verdict.level === "not_sure";
  const otherItems = result.top3.slice(1, 3);
  const canOpenTreatment = verdict.kind === "disease" && Boolean(top1);

  return (
    <div
      className={
        treatmentOpen && canOpenTreatment && top1
          ? "grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start"
          : "space-y-5"
      }
    >
      {/* Left column (full width when treatment panel is closed) */}
      <div className="min-w-0 space-y-5">
        {/* Primary single verdict card */}
        <VerdictCard
          crop={crop}
          previewUrl={previewUrl}
          result={result}
          verdict={verdict}
          onAskExpertScroll={() => scrollToElement("ask-expert-section")}
        />

        {/* Collapsed "Other possibilities (2)" */}
        <OtherPossibilities items={otherItems} />

        {/* Three big action buttons */}
        <ActionRow
          hasTreatment={canOpenTreatment}
          isTreatmentOpen={treatmentOpen}
          onSeeTreatment={handleSeeTreatment}
          onAskExpert={() => scrollToElement("ask-expert-section")}
          onScanAnother={onScanAnother}
        />

        <ScanFertilizerCard crop={crop} />

        {/* Single honesty note */}
        <p className="rounded-[20px] border border-stone-200 bg-stone-50 px-5 py-3.5 text-sm leading-relaxed text-stone-700">
          {rt.honestyNote} {rt.photosNotSaved}
        </p>

        {/* Non-blocking save notice for logged-in users and guests */}
        {saveState !== "idle" && (
          <div
            aria-live="polite"
            className={`flex flex-wrap items-center justify-between gap-2 rounded-[20px] border px-5 py-3.5 text-sm ${
              saveState === "saved"
                ? "border-forest/30 bg-mint-soft text-forest"
                : "border-stone-200 bg-stone-50 text-stone-700"
            }`}
          >
            <span className="font-medium">
              {saveState === "saved"
                ? rt.savedToHistory
                : saveState === "failed"
                  ? rt.saveFailed
                  : rt.loginToSave}
            </span>
            {saveState === "saved" && (
              <Link
                href="/dashboard/history"
                className="font-semibold underline underline-offset-4 hover:text-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              >
                {rt.viewHistoryLink}
              </Link>
            )}
            {saveState === "guest" && (
              <Link
                href="/login"
                className="font-semibold text-forest underline underline-offset-4 hover:text-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              >
                {rt.loginLink}
              </Link>
            )}
          </div>
        )}

        {/* Existing Ask-an-expert flow (unchanged eligibility & API contract) */}
        <div id="ask-expert-section">
          <AskExpertPanel
            key={expertPrefill.key}
            crop={crop}
            result={result}
            photo={reviewPhoto}
            role={reviewRole}
            uncertain={isUncertain}
            defaultNote={expertPrefill.note}
            defaultOpen={expertPrefill.open}
          />
        </div>
      </div>

      {/* Dedicated treatment panel: scrolls into view on phones, sticky side panel on desktop */}
      {treatmentOpen && canOpenTreatment && top1 && (
        <div className="min-w-0 lg:sticky lg:top-24">
          <TreatmentPanel
            crop={crop}
            diseaseCode={top1.code}
            visibility={visibility}
            onClose={() => updateTreatmentOpen(false)}
            onAskExpert={() => scrollToElement("ask-expert-section")}
            onScanAnother={onScanAnother}
            onReportWrongInfo={handleReportWrongInfo}
          />
        </div>
      )}
    </div>
  );
}
