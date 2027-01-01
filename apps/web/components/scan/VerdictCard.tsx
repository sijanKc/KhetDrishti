"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Leaf,
  UserCheck,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { getDiseaseName } from "@/lib/disease-names";
import type { PredictResponse, ScanCrop } from "@/lib/scan-rules";
import type { MatchLevel, ScanVerdict } from "@/lib/scan-verdict";

interface VerdictCardProps {
  crop: ScanCrop;
  previewUrl: string | null;
  result: PredictResponse;
  verdict: ScanVerdict;
  expertSlot?: ReactNode;
  onAskExpertScroll?: () => void;
}

function NoLeafIcon({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      className={`${compact ? "h-8 w-8" : "h-12 w-12"} shrink-0 text-stone-600`}
    >
      <path
        d="M12 36 C12 20 22 10 38 10 C38 26 28 36 12 36 Z"
        fill="#E7E5E4"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M12 36 L30 18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M9 9 L39 39"
        fill="none"
        stroke="#57534E"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function HealthyLeafIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 56 56"
      className="h-14 w-14 shrink-0 text-forest"
    >
      <circle cx="28" cy="28" r="25" fill="#DCFCE7" />
      <path
        d="M16 40 C16 24 26 14 42 14 C42 30 32 40 16 40 Z"
        fill="#ffffff"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M16 40 L34 22 M25 31 L24 23 M25 31 L33 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MatchBadge({ level, label }: { level: MatchLevel; label: string }) {
  if (level === "strong") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-forest/30 bg-mint px-3.5 py-1.5 text-sm font-bold text-forest">
        <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0" />
        <span>{label}</span>
      </span>
    );
  }

  if (level === "possible") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-700/25 bg-emerald-50 px-3.5 py-1.5 text-sm font-bold text-emerald-900">
        <Leaf aria-hidden="true" className="h-4 w-4 shrink-0" />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400 bg-amber-100 px-3.5 py-1.5 text-sm font-bold text-amber-950">
      <AlertTriangle aria-hidden="true" className="h-4 w-4 shrink-0" />
      <span>{label}</span>
    </span>
  );
}

// Displays ONE clear verdict card with the user's photo as a small rounded thumbnail inside.
export function VerdictCard({
  crop,
  previewUrl,
  result,
  verdict,
  expertSlot,
  onAskExpertScroll,
}: VerdictCardProps) {
  const { lang, t } = useLanguage();
  const rt = t.scan.result;
  const cropLabel = t.scan.crops[crop];

  const predictedCrop =
    result.predicted_crop && result.predicted_crop !== crop
      ? result.predicted_crop
      : undefined;
  const predictedLabel = predictedCrop
    ? t.scan.crops[predictedCrop].name
    : "";

  const thumbnail = previewUrl ? (
    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-black/10 bg-stone-100 sm:h-24 sm:w-24">
      <Image
        src={previewUrl}
        alt={rt.photoAlt}
        width={96}
        height={96}
        unoptimized
        className="h-full w-full object-cover"
      />
    </div>
  ) : null;

  // (a) not_leaf — grey card
  if (verdict.kind === "not_leaf") {
    return (
      <div className="verdict-enter space-y-5 rounded-[20px] border-2 border-stone-300 bg-stone-100 p-5 text-stone-900 sm:p-7">
        <div className="flex items-start gap-4">
          {thumbnail ?? <NoLeafIcon />}
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex items-center gap-2 text-stone-700">
              {previewUrl && <NoLeafIcon compact />}
              <h2 className="text-2xl font-bold leading-tight text-stone-900">
                {rt.notLeafTitle}
              </h2>
            </div>
            <p className="text-base leading-relaxed text-stone-700">
              {rt.notLeafMessage}
            </p>
          </div>
        </div>

        <div>{expertSlot}</div>
      </div>
    );
  }

  // (b) needs_expert — amber card
  if (verdict.kind === "needs_expert") {
    return (
      <div className="verdict-enter space-y-5 rounded-[20px] border-2 border-amber-300 bg-amber-50 p-5 text-amber-950 sm:p-7">
        <div className="flex items-start gap-4">
          {thumbnail}
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex items-center gap-2 text-amber-800">
              <HelpCircle aria-hidden="true" className="h-6 w-6 shrink-0" />
              <h2 className="text-2xl font-bold leading-tight text-amber-950">
                {rt.needsExpertTitle}
              </h2>
            </div>
            <p className="text-base leading-relaxed text-amber-900">
              {rt.needsExpertMessage}
            </p>
          </div>
        </div>

        <div>{expertSlot}</div>
      </div>
    );
  }

  // (c) crop_mismatch — amber card with existing two buttons
  if (verdict.kind === "crop_mismatch") {
    return (
      <div className="verdict-enter space-y-5 rounded-[20px] border-2 border-amber-300 bg-amber-50 p-5 text-amber-950 sm:p-7">
        <div className="flex items-start gap-4">
          {thumbnail}
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex items-center gap-2 text-amber-800">
              <AlertTriangle aria-hidden="true" className="h-6 w-6 shrink-0" />
              <h2 className="text-2xl font-bold leading-tight text-amber-950">
                {rt.cropMismatchTitle.replace("{predicted}", predictedLabel)}
              </h2>
            </div>
            <p className="text-base leading-relaxed text-amber-900">
              {rt.cropMismatchMessage
                .replace("{predicted}", predictedLabel)
                .replace("{chosen}", cropLabel.name)}
            </p>
          </div>
        </div>

        <div>{expertSlot}</div>
      </div>
    );
  }

  const top1 = result.top3[0];
  const percent = top1
    ? Math.round(Math.max(0, Math.min(1, top1.confidence)) * 100)
    : 0;
  const level: MatchLevel = verdict.level ?? "not_sure";
  const isUncertainLevel = level === "not_sure";

  // (d) accept and top1 is healthy
  if (verdict.kind === "healthy") {
    return (
      <div
        className={`verdict-enter rounded-[20px] border-2 p-5 sm:p-7 ${
          isUncertainLevel
            ? "border-amber-300 bg-amber-50 text-amber-950"
            : "border-forest/35 bg-mint-soft text-stone-900"
        }`}
      >
        <div className="flex items-start gap-4">
          {thumbnail}
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              {!isUncertainLevel && <HealthyLeafIcon />}
              <div>
                <p className="text-sm font-medium text-forest">
                  {cropLabel.name} ({cropLabel.secondary})
                </p>
                <h2 className="text-2xl font-bold leading-tight text-stone-900 sm:text-3xl">
                  {rt.healthyTitle}
                </h2>
              </div>
            </div>

            {isUncertainLevel && (
              <div className="space-y-1">
                <MatchBadge level="not_sure" label={rt.matchLevels.not_sure} />
                <p className="text-xs font-medium text-amber-900">
                  {rt.systemGuessLabel.replace("{percent}", String(percent))}
                </p>
              </div>
            )}

            <p
              className={`text-base leading-relaxed ${
                isUncertainLevel ? "text-amber-900" : "text-stone-700"
              }`}
            >
              {isUncertainLevel ? rt.healthyUncertainNote : rt.healthyNote}
            </p>

            {isUncertainLevel && onAskExpertScroll && (
              <button
                type="button"
                onClick={onAskExpertScroll}
                className="mt-1 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-forest px-5 text-base font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              >
                <UserCheck aria-hidden="true" className="h-5 w-5 shrink-0" />
                <span>{rt.askExpertBtn}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // (e) accept and a disease
  const diseaseName = top1 ? getDiseaseName(top1.code, lang) : rt.needsExpertTitle;

  return (
    <div
      className={`verdict-enter rounded-[20px] border-2 p-5 sm:p-7 ${
        isUncertainLevel
          ? "border-amber-300 bg-amber-50/80 text-amber-950"
          : level === "strong"
            ? "border-forest/40 bg-white text-stone-900 shadow-xs"
            : "border-emerald-700/25 bg-white text-stone-900 shadow-xs"
      }`}
    >
      <div className="flex items-start gap-4">
        {thumbnail}
        <div className="min-w-0 flex-1 space-y-2.5">
          <p className="text-sm font-medium text-forest">
            {cropLabel.name} ({cropLabel.secondary})
          </p>

          <h2 className="text-2xl font-bold leading-tight text-stone-900 sm:text-3xl">
            {diseaseName}
          </h2>

          <div className="space-y-1">
            <MatchBadge level={level} label={rt.matchLevels[level]} />
            <p className="text-sm font-medium text-stone-600">
              {rt.systemGuessLabel.replace("{percent}", String(percent))}
            </p>
          </div>
        </div>
      </div>

      <p
        className={`mt-4 text-base leading-relaxed ${
          isUncertainLevel ? "text-amber-950" : "text-stone-700"
        }`}
      >
        {rt.diseaseSentences[level]}
      </p>

      {isUncertainLevel && onAskExpertScroll && (
        <button
          type="button"
          onClick={onAskExpertScroll}
          className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-forest px-5 text-base font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest sm:w-auto"
        >
          <UserCheck aria-hidden="true" className="h-5 w-5 shrink-0" />
          <span>{rt.askExpertBtn}</span>
        </button>
      )}
    </div>
  );
}
