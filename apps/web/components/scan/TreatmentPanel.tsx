"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Flag,
  RotateCcw,
  ShieldCheck,
  UserCheck,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { TreatmentBlock } from "@/components/scan/TreatmentBlock";
import { VerifiedBadge } from "@/components/scan/VerifiedBadge";
import {
  resolveDiseaseInfoState,
  type TreatmentVisibility,
} from "@/lib/advice-rules";
import type { DiseaseInfoEntry } from "@/lib/disease-info";
import { getDiseaseName } from "@/lib/disease-names";

interface TreatmentPanelProps {
  id?: string;
  crop: string;
  diseaseCode: string;
  visibility: TreatmentVisibility;
  initialEntry?: DiseaseInfoEntry | null;
  onClose?: () => void;
  onAskExpert?: () => void;
  onScanAnother?: () => void;
  onReportWrongInfo?: (prefilledNote: string) => void;
  /** When true (e.g. history detail page without a saved photo), actions link to /scan. */
  historyMode?: boolean;
}

type FetchState =
  | { status: "idle" | "loading" }
  | { status: "ready"; entry: DiseaseInfoEntry | null }
  | { status: "error" };

function safeReferenceUrl(value: string | undefined): string | null {
  if (!value) {
    return null;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:"
      ? value
      : null;
  } catch {
    return null;
  }
}

function WhatIsItIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </svg>
  );
}

function RecogniseIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z" />
      <circle cx="12" cy="12" r="2.5" />
    </svg>
  );
}

function WhatToDoIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 11l3 3L21 5" />
      <path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9" />
    </svg>
  );
}

function PreventIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z" />
    </svg>
  );
}

function LoadingSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-live="polite" className="space-y-3">
      <p className="sr-only">{label}</p>
      <div className="h-14 animate-pulse rounded-[16px] bg-mint-soft" />
      <div className="h-14 animate-pulse rounded-[16px] bg-mint-soft" />
      <div className="h-24 animate-pulse rounded-[16px] bg-stone-100" />
    </div>
  );
}

// Dedicated in-page treatment panel (section on phones, side panel on desktop; no modal trap).
// Displays strictly verified DiseaseInfo text as plain text with line breaks preserved.
export function TreatmentPanel({
  id = "treatment-panel",
  crop,
  diseaseCode,
  visibility,
  initialEntry,
  onClose,
  onAskExpert,
  onScanAnother,
  onReportWrongInfo,
  historyMode = false,
}: TreatmentPanelProps) {
  const { lang, t } = useLanguage();
  const tt = t.scan.treatment;
  const fallbackDiseaseName = getDiseaseName(diseaseCode, lang);

  const shouldFetch = visibility === "eligible" && initialEntry === undefined;
  const [retryToken, setRetryToken] = useState(0);
  const [fetchState, setFetchState] = useState<FetchState>(() =>
    shouldFetch
      ? { status: "loading" }
      : { status: "ready", entry: initialEntry ?? null }
  );

  useEffect(() => {
    if (!shouldFetch) {
      return;
    }

    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch(
          `/api/advice?code=${encodeURIComponent(diseaseCode)}&crop=${encodeURIComponent(crop)}`,
          { cache: "no-store", signal: controller.signal }
        );
        if (!response.ok) {
          if (!controller.signal.aborted) {
            setFetchState({ status: "error" });
          }
          return;
        }
        const data = (await response.json()) as {
          entry?: DiseaseInfoEntry | null;
        };
        if (!controller.signal.aborted) {
          setFetchState({ status: "ready", entry: data.entry ?? null });
        }
      } catch {
        if (!controller.signal.aborted) {
          setFetchState({ status: "error" });
        }
      }
    }

    void load();
    return () => controller.abort();
  }, [crop, diseaseCode, shouldFetch, retryToken]);

  const activeEntry =
    initialEntry !== undefined
      ? initialEntry
      : fetchState.status === "ready"
        ? fetchState.entry
        : null;

  const infoState =
    visibility === "eligible" &&
    (initialEntry !== undefined || fetchState.status === "ready")
      ? resolveDiseaseInfoState(activeEntry, lang)
      : null;

  const diseaseName =
    infoState?.available && infoState.blocks.name.text
      ? infoState.blocks.name.text
      : fallbackDiseaseName;
  const reportPrefill = tt.reportNoteTemplate.replace("{disease}", diseaseName);

  function getFallbackLabel(fallbackLang: "en" | "ne" | null): string | null {
    if (fallbackLang === "en") {
      return tt.enOnly;
    }
    if (fallbackLang === "ne") {
      return tt.neOnly;
    }
    return null;
  }

  function renderBlocks() {
    if (!infoState || !infoState.available) {
      return null;
    }

    const blockDefs: Array<{
      key: string;
      title: string;
      icon: ReactNode;
      fallbackLabel: string | null;
      body: ReactNode;
    }> = [];

    const name = infoState.blocks.name;
    const cause = infoState.blocks.cause;
    if (name.text || cause.text) {
      blockDefs.push({
        key: "what-is-it",
        title: tt.blocks.whatIsIt,
        icon: <WhatIsItIcon />,
        fallbackLabel:
          getFallbackLabel(name.fallbackLang) ??
          getFallbackLabel(cause.fallbackLang),
        body: (
          <div className="space-y-2">
            {name.text && (
              <p className="font-bold text-stone-900">{name.text}</p>
            )}
            {cause.text && (
              <p className="whitespace-pre-wrap">{cause.text}</p>
            )}
          </div>
        ),
      });
    }

    // 2. How to recognise (symptoms)
    if (infoState.blocks.symptoms.text) {
      blockDefs.push({
        key: "recognise",
        title: tt.blocks.recognise,
        icon: <RecogniseIcon />,
        fallbackLabel: getFallbackLabel(infoState.blocks.symptoms.fallbackLang),
        body: (
          <p className="whitespace-pre-wrap">
            {infoState.blocks.symptoms.text}
          </p>
        ),
      });
    }

    // 3. What to do now (treatment)
    if (infoState.blocks.treatment.text) {
      blockDefs.push({
        key: "what-to-do",
        title: tt.blocks.whatToDo,
        icon: <WhatToDoIcon />,
        fallbackLabel: getFallbackLabel(
          infoState.blocks.treatment.fallbackLang
        ),
        body: (
          <p className="whitespace-pre-wrap">
            {infoState.blocks.treatment.text}
          </p>
        ),
      });
    }

    // 4. How to prevent (prevention)
    if (infoState.blocks.prevention.text) {
      blockDefs.push({
        key: "prevent",
        title: tt.blocks.prevent,
        icon: <PreventIcon />,
        fallbackLabel: getFallbackLabel(
          infoState.blocks.prevention.fallbackLang
        ),
        body: (
          <p className="whitespace-pre-wrap">
            {infoState.blocks.prevention.text}
          </p>
        ),
      });
    }

    return (
      <div className="space-y-3">
        {blockDefs.map((block, index) => (
          <TreatmentBlock
            key={block.key}
            title={block.title}
            icon={block.icon}
            defaultOpen={index < 2}
            fallbackLabel={block.fallbackLabel}
          >
            {block.body}
          </TreatmentBlock>
        ))}

        {/* Fixed safety line */}
        <div className="space-y-3 rounded-[16px] border border-forest/15 bg-mint-soft/70 p-4">
          <p className="flex items-start gap-2 rounded-xl border border-forest/20 bg-white px-3.5 py-2.5 text-sm font-medium leading-relaxed text-stone-800">
            <ShieldCheck
              aria-hidden="true"
              className="mt-0.5 h-5 w-5 shrink-0 text-forest"
            />
            <span>{tt.safetyLine}</span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <aside
      id={id}
      aria-label={tt.panelTitle}
      className="verdict-enter space-y-4 rounded-[20px] border-2 border-forest/20 bg-white p-5 shadow-xs sm:p-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-stone-200 pb-3">
        <h3 className="text-xl font-bold text-stone-900 sm:text-2xl">
          {tt.panelTitle}
        </h3>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={tt.closePanel}
            className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-700 transition-colors hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        )}
      </div>
      {infoState?.available && (
        <VerifiedBadge level={infoState.level} />
      )}

      {/* Live region for panel body */}
      <div aria-live="polite" className="space-y-4">
        {visibility === "blocked_uncertain" && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-[16px] border border-amber-300 bg-amber-50 p-4 text-amber-950"
          >
            <AlertTriangle
              aria-hidden="true"
              className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
            />
            <p className="text-base font-semibold leading-relaxed">
              {tt.uncertainText}
            </p>
          </div>
        )}

        {visibility === "healthy" && (
          <div className="rounded-[16px] border border-forest/25 bg-mint-soft p-4 text-base leading-relaxed text-forest">
            {tt.healthyText}
          </div>
        )}

        {visibility === "eligible" &&
          shouldFetch &&
          fetchState.status === "loading" && (
            <LoadingSkeleton label={tt.loading} />
          )}

        {visibility === "eligible" &&
          shouldFetch &&
          fetchState.status === "error" && (
            <div
              role="alert"
              className="space-y-3 rounded-[16px] border border-crimson/30 bg-red-50 p-4"
            >
              <p className="text-base font-medium text-crimson">
                {tt.loadError}
              </p>
              <button
                type="button"
                onClick={() => {
                  setFetchState({ status: "loading" });
                  setRetryToken((n) => n + 1);
                }}
                className="inline-flex min-h-12 items-center justify-center rounded-xl border border-crimson/40 bg-white px-4 text-sm font-semibold text-crimson hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
              >
                {tt.retryBtn}
              </button>
            </div>
          )}

        {visibility === "eligible" && infoState && !infoState.available && (
          <div className="rounded-[16px] border border-stone-200 bg-stone-50 p-4 text-base leading-relaxed text-stone-800">
            {tt.unavailableText}
          </div>
        )}

        {visibility === "eligible" &&
          infoState &&
          infoState.available &&
          renderBlocks()}

        {visibility === "eligible" && infoState?.available && (
          <section
            aria-labelledby={`${id}-references-heading`}
            className="space-y-2 rounded-[16px] border border-stone-200 bg-white p-4"
          >
            <h4
              id={`${id}-references-heading`}
              className="text-base font-bold text-stone-900"
            >
              {tt.referencesTitle}
            </h4>
            <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-stone-700">
              {infoState.references.map((reference, index) => {
                const href = safeReferenceUrl(reference.url);
                return (
                  <li key={`${reference.title}-${reference.publisher}-${index}`}>
                    {href ? (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-forest underline underline-offset-4 hover:text-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                        aria-label={`${tt.referenceLink}: ${reference.title}`}
                      >
                        {reference.title}
                      </a>
                    ) : (
                      reference.title
                    )}
                    {`, ${reference.publisher}`}
                    {reference.year !== undefined && `, ${reference.year}`}
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>

      {/* Fixed guidance-only notice (always shown) */}
      <p className="rounded-[16px] border-l-4 border-l-crimson bg-red-50/60 px-4 py-3 text-sm font-medium leading-relaxed text-stone-800">
        {tt.guidanceDisclaimer}
      </p>

      {/* Action buttons under the panel */}
      <div className="space-y-3 border-t border-stone-200 pt-4">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {historyMode ? (
            <Link
              href="/scan"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-forest px-4 text-base font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              <UserCheck aria-hidden="true" className="h-5 w-5 shrink-0" />
              <span>{tt.askExpertBtn}</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={onAskExpert}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-forest px-4 text-base font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              <UserCheck aria-hidden="true" className="h-5 w-5 shrink-0" />
              <span>{tt.askExpertBtn}</span>
            </button>
          )}

          {historyMode ? (
            <Link
              href="/scan"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-forest bg-white px-4 text-base font-semibold text-forest transition-colors hover:bg-mint/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              <RotateCcw aria-hidden="true" className="h-5 w-5 shrink-0" />
              <span>{tt.scanAnotherBtn}</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={onScanAnother}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-forest bg-white px-4 text-base font-semibold text-forest transition-colors hover:bg-mint/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              <RotateCcw aria-hidden="true" className="h-5 w-5 shrink-0" />
              <span>{tt.scanAnotherBtn}</span>
            </button>
          )}
        </div>

        {/* Small "Report wrong information" link */}
        {historyMode ? (
          <Link
            href={`/scan?reportWrongInfo=${encodeURIComponent(reportPrefill)}`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-1 text-sm font-medium text-stone-600 underline underline-offset-4 transition-colors hover:text-crimson focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            <Flag aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{tt.reportWrongInfo}</span>
          </Link>
        ) : (
          onReportWrongInfo && (
            <button
              type="button"
              onClick={() => onReportWrongInfo(reportPrefill)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-1 text-sm font-medium text-stone-600 underline underline-offset-4 transition-colors hover:text-crimson focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              <Flag aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{tt.reportWrongInfo}</span>
            </button>
          )
        )}
      </div>
    </aside>
  );
}
