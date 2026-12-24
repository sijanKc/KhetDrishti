"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { formatDate } from "@/lib/format";
import { getDiseaseName } from "@/lib/disease-names";
import { getCropLabel } from "@/lib/review-data";

export interface ExpertHistoryItem {
  id: string;
  crop: string;
  modelTopCode: string;
  expertLabel: string;
  answeredAt: string | null;
  agreed: boolean;
}

export function ExpertHistoryList({
  cases,
  agreed,
  disagreed,
  page,
  pageCount,
}: {
  cases: ExpertHistoryItem[];
  agreed: number;
  disagreed: number;
  page: number;
  pageCount: number;
}) {
  const { lang, t } = useLanguage();
  const text = t.expertReview;

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
          {text.historyTitle}
        </h1>
        <p className="mt-2 text-sm text-stone-600">{text.historySubtitle}</p>
      </header>

      <section
        aria-label={text.modelSummary}
        className="rounded-xl border border-forest/20 bg-mint-soft/60 p-4"
      >
        <h2 className="font-bold text-stone-900">{text.modelSummary}</h2>
        <p className="mt-1 text-sm text-stone-700">
          {text.agreed} {agreed}, {text.disagreed} {disagreed}
        </p>
      </section>

      {cases.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-6 text-center">
          <p className="font-semibold text-stone-800">{text.historyEmpty}</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {cases.map((reviewCase) => (
            <li key={reviewCase.id}>
              <Link
                href={`/expert/cases/${reviewCase.id}`}
                className="block min-h-20 rounded-xl border border-stone-200 bg-white p-4 transition-colors hover:border-forest/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-stone-900">
                      {getCropLabel(reviewCase.crop, t.scan.crops)}
                    </p>
                    <p className="mt-1 text-sm text-stone-700">
                      {text.expertLabel}:{" "}
                      {reviewCase.expertLabel === "unknown"
                        ? text.unknownLabel
                        : getDiseaseName(reviewCase.expertLabel, lang)}
                    </p>
                    <p className="mt-1 text-sm text-stone-600">
                      {text.answeredOn}:{" "}
                      {reviewCase.answeredAt
                        ? formatDate(reviewCase.answeredAt, lang)
                        : "—"}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      reviewCase.agreed
                        ? "bg-mint text-forest"
                        : "bg-amber-50 text-amber-900"
                    }`}
                  >
                    {reviewCase.agreed ? text.modelAgreed : text.modelDisagreed}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {pageCount > 1 && (
        <nav
          aria-label={text.historyTitle}
          className="flex items-center justify-between gap-3 rounded-xl bg-white p-3"
        >
          <Link
            href={`/expert/history?page=${Math.max(1, page - 1)}`}
            aria-disabled={page <= 1}
            tabIndex={page <= 1 ? -1 : 0}
            className={`inline-flex min-h-11 items-center rounded-lg px-3 font-semibold ${
              page <= 1 ? "pointer-events-none text-stone-400" : "text-forest"
            }`}
          >
            {text.previous}
          </Link>
          <span className="text-sm text-stone-600">
            {text.page} {page}
          </span>
          <Link
            href={`/expert/history?page=${Math.min(pageCount, page + 1)}`}
            aria-disabled={page >= pageCount}
            tabIndex={page >= pageCount ? -1 : 0}
            className={`inline-flex min-h-11 items-center rounded-lg px-3 font-semibold ${
              page >= pageCount ? "pointer-events-none text-stone-400" : "text-forest"
            }`}
          >
            {text.next}
          </Link>
        </nav>
      )}
    </div>
  );
}
