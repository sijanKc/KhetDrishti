"use client";

import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { UncertainBanner } from "@/components/scan/UncertainBanner";
import { AskExpertPanel } from "@/components/scan/AskExpertPanel";
import { getDiseaseName } from "@/lib/disease-names";
import type { UserRole } from "@/lib/roles";
import {
  isHealthyPrediction,
  isUncertainPrediction,
  type PredictResponse,
  type ScanCrop,
} from "@/lib/scan-rules";

export type SaveNoticeState = "idle" | "saved" | "failed" | "guest";

interface ResultViewProps {
  crop: ScanCrop;
  previewUrl: string | null;
  result: PredictResponse;
  reviewPhoto: File | null;
  reviewRole: UserRole | null | undefined;
  saveState: SaveNoticeState;
  onScanAnother: () => void;
}

// Displays top-3 model estimates, uncertainty banner, save notice, honesty note, and coming-soon placeholders.
export function ResultView({
  crop,
  previewUrl,
  result,
  reviewPhoto,
  reviewRole,
  saveState,
  onScanAnother,
}: ResultViewProps) {
  const { lang, t } = useLanguage();
  const rt = t.scan.result;
  const cropLabel = t.scan.crops[crop];

  const top1 = result.top3[0];
  const isHealthyTop1 = top1 ? isHealthyPrediction(top1.code) : false;
  const isUncertain = isUncertainPrediction(result);

  return (
    <div className="space-y-6">
      {/* Header row with reset button */}
      <div className="flex flex-col gap-3 border-b border-stone-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-stone-900 sm:text-2xl">
            {rt.title}
          </h2>
          <p className="mt-1 text-sm font-medium text-stone-600">
            {rt.cropLabel}:{" "}
            <span className="font-bold text-forest">
              {cropLabel.name} ({cropLabel.secondary})
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={onScanAnother}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-forest bg-white px-4 text-sm font-semibold text-forest transition-colors hover:bg-mint/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
        >
          <RotateCcw className="h-4 w-4 shrink-0" />
          <span>{rt.scanAnotherBtn}</span>
        </button>
      </div>

      {/* Photo thumbnail beside the result area */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        {previewUrl && (
          <div className="h-32 w-32 shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-stone-100 sm:h-36 sm:w-36">
            <Image
              src={previewUrl}
              alt={rt.photoAlt}
              width={144}
              height={144}
              unoptimized
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-4">
          {isHealthyTop1 && !isUncertain && (
            <div className="rounded-xl border border-forest/30 bg-mint-soft px-4 py-3.5">
              <div className="flex items-center gap-2 text-forest">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <p className="text-base font-bold">{rt.healthyTitle}</p>
              </div>
              <p className="mt-1 text-sm leading-relaxed text-stone-700">
                {rt.healthyNote}
              </p>
            </div>
          )}

          {/* Yellow uncertain banner above the top-3 list */}
          {isUncertain && <UncertainBanner />}

          {/* Top-3 predictions list */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-stone-900">
                {rt.top3Heading}
              </h3>
              <span className="text-xs font-medium text-stone-600">
                {rt.estimateLabel}
              </span>
            </div>

            <ul className="space-y-2.5">
              {result.top3.slice(0, 3).map((item, index) => {
                const percent = Math.round(
                  Math.max(0, Math.min(1, item.confidence)) * 100
                );
                const isFirst = index === 0;

                return (
                  <li
                    key={item.code}
                    className={`rounded-xl border p-4 ${
                      isFirst
                        ? "border-forest bg-mint-soft/80"
                        : "border-stone-200 bg-white"
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <p
                        className={`text-sm sm:text-base ${
                          isFirst
                            ? "font-bold text-stone-900"
                            : "font-medium text-stone-800"
                        }`}
                      >
                        {getDiseaseName(item.code, lang)}
                      </p>
                      <span
                        className={`shrink-0 text-sm sm:text-base ${
                          isFirst
                            ? "font-bold text-forest"
                            : "font-semibold text-stone-700"
                        }`}
                      >
                        {percent}%
                      </span>
                    </div>

                    <div
                      aria-hidden="true"
                      className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-mint"
                    >
                      <div
                        className={`h-full rounded-full ${
                          isFirst ? "bg-forest" : "bg-stone-400"
                        }`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>

                    <p className="mt-1.5 text-xs text-stone-500">
                      {rt.estimateLabel}: {percent}%
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      {/* Non-blocking save notice for logged-in users and guests */}
      {saveState !== "idle" && (
        <div
          aria-live="polite"
          className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 text-sm ${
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
              className="font-semibold underline underline-offset-4 hover:text-forest-dark"
            >
              {rt.viewHistoryLink}
            </Link>
          )}
          {saveState === "guest" && (
            <Link
              href="/login"
              className="font-semibold text-forest underline underline-offset-4 hover:text-forest-dark"
            >
              {rt.loginLink}
            </Link>
          )}
        </div>
      )}

      {/* Honesty note under results */}
      <p className="rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm leading-relaxed text-stone-700">
        {rt.honestyNote} {rt.photosNotSaved}
      </p>

      {/* Treatment and Fertilizer coming-soon cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-stone-900">
              {rt.treatmentTitle}
            </h3>
            <span className="rounded-full bg-mint px-2.5 py-0.5 text-xs font-semibold text-forest">
              {rt.comingSoon}
            </span>
          </div>
          <p className="mt-2 text-sm text-stone-600">{rt.comingSoonNote}</p>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-stone-900">
              {rt.fertilizerTitle}
            </h3>
            <span className="rounded-full bg-mint px-2.5 py-0.5 text-xs font-semibold text-forest">
              {rt.comingSoon}
            </span>
          </div>
          <p className="mt-2 text-sm text-stone-600">{rt.comingSoonNote}</p>
        </div>
      </div>

      <AskExpertPanel
        crop={crop}
        result={result}
        photo={reviewPhoto}
        role={reviewRole}
        uncertain={isUncertain}
      />
    </div>
  );
}
