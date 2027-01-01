"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Loader2, Trash2 } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { TreatmentPanel } from "@/components/scan/TreatmentPanel";
import { UncertainBanner } from "@/components/scan/UncertainBanner";
import { getTreatmentVisibility } from "@/lib/advice-rules";
import type { DiseaseInfoEntry } from "@/lib/disease-info";
import { getDiseaseName } from "@/lib/disease-names";
import { formatDate } from "@/lib/format";
import {
  isHealthyPrediction,
  type PredictionItem,
} from "@/lib/scan-rules";

export interface ScanDetailData {
  id: string;
  crop: string;
  cropMatch: number;
  topCode: string;
  topConfidence: number;
  results: PredictionItem[];
  uncertain: boolean;
  createdAt: string;
}

function getCropLabel(
  crop: string,
  crops: {
    potato: { name: string; secondary: string };
    tomato: { name: string; secondary: string };
    maize: { name: string; secondary: string };
  }
): string {
  if (crop === "potato" || crop === "tomato" || crop === "maize") {
    return `${crops[crop].name} (${crops[crop].secondary})`;
  }
  return crop;
}

export function ScanDetailView({
  scan,
  treatmentEntry = null,
}: {
  scan: ScanDetailData;
  treatmentEntry?: DiseaseInfoEntry | null;
}) {
  const router = useRouter();
  const { lang, t } = useLanguage();
  const ht = t.dashboard.history;
  const rt = t.scan.result;

  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(false);

  const top1 = scan.results[0];
  const isHealthyTop1 = top1 ? isHealthyPrediction(top1.code) : false;
  const treatmentVisibility = getTreatmentVisibility({
    crop: scan.crop,
    status: "accept",
    crop_mismatch: false,
    crop_match: scan.cropMatch,
    top3: scan.results,
    uncertain: scan.uncertain,
  });

  async function handleConfirmDelete() {
    if (deleting) {
      return;
    }
    setDeleting(true);
    setError(false);

    try {
      const response = await fetch(`/api/scans/${encodeURIComponent(scan.id)}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        setError(true);
        setDeleting(false);
        return;
      }

      router.replace("/dashboard/history");
      router.refresh();
    } catch {
      setError(true);
      setDeleting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <Link
        href="/dashboard/history"
        className="inline-flex min-h-12 items-center gap-2 text-sm font-semibold text-forest hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
      >
        <ArrowLeft className="h-4 w-4 shrink-0" />
        <span>{ht.backToHistory}</span>
      </Link>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
      <div className="space-y-6 rounded-2xl border border-forest/15 bg-white p-5 shadow-xs sm:p-8">
        <div className="border-b border-stone-200 pb-4">
          <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
            {ht.detailTitle}
          </h1>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-stone-600">
            <p>
              {rt.cropLabel}:{" "}
              <span className="font-bold text-forest">
                {getCropLabel(scan.crop, t.scan.crops)}
              </span>
            </p>
            <p>
              {ht.scannedOn}:{" "}
              <span className="font-semibold text-stone-800">
                {formatDate(scan.createdAt, lang)}
              </span>
            </p>
          </div>
          <p className="mt-2 text-xs text-stone-500">{ht.photosNotSaved}</p>
        </div>

        {isHealthyTop1 && !scan.uncertain && (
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

        {scan.uncertain && <UncertainBanner />}

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-stone-900">
              {rt.top3Heading}
            </h2>
            <span className="text-xs font-medium text-stone-600">
              {rt.estimateLabel}
            </span>
          </div>

          <ul className="space-y-2.5">
            {scan.results.slice(0, 3).map((item, index) => {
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
                </li>
              );
            })}
          </ul>
        </div>

        {/* Early prototype honesty note */}
        <p className="rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm leading-relaxed text-stone-700">
          {rt.honestyNote}
        </p>

        {/* Inline delete confirmation */}
        <div
          aria-live="polite"
          className="border-t border-stone-200 pt-5"
        >
          {error && (
            <p
              role="alert"
              className="mb-3 rounded-lg border-l-4 border-l-crimson bg-red-50 px-4 py-3 text-sm font-medium text-crimson"
            >
              {ht.deleteError}
            </p>
          )}

          {confirming ? (
            <div className="rounded-xl border border-crimson/30 bg-red-50/60 p-4">
              <p className="text-sm font-bold text-stone-900">
                {ht.confirmDeleteTitle}
              </p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={deleting}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-crimson px-5 text-sm font-semibold text-white transition-colors hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson disabled:opacity-70"
                >
                  {deleting ? (
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4 shrink-0" />
                  )}
                  <span>{deleting ? ht.deletingBtn : ht.confirmDeleteBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirming(false);
                    setError(false);
                  }}
                  disabled={deleting}
                  className="inline-flex min-h-12 items-center justify-center rounded-lg border border-stone-300 bg-white px-5 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:opacity-60"
                >
                  {ht.cancelBtn}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-crimson/40 bg-white px-5 text-sm font-semibold text-crimson transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
            >
              <Trash2 className="h-4 w-4 shrink-0" />
              <span>{ht.deleteBtn}</span>
            </button>
          )}
        </div>
      </div>

      {/* Same treatment panel as /scan (stacked on phones, side panel on desktop) */}
      <div className="min-w-0 lg:sticky lg:top-24">
        <TreatmentPanel
          crop={scan.crop}
          diseaseCode={scan.topCode}
          visibility={treatmentVisibility}
          initialEntry={treatmentEntry}
          historyMode
        />
      </div>
      </div>
    </div>
  );
}
