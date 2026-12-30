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

export interface ExpertHistoryFilters {
  page: number;
  crop: "all" | "potato" | "tomato" | "maize";
  agreement: "all" | "agreed" | "disagreed";
  from?: string;
  to?: string;
}

export function ExpertHistoryList({
  cases,
  agreed,
  disagreed,
  page,
  pageCount,
  filters,
}: {
  cases: ExpertHistoryItem[];
  agreed: number;
  disagreed: number;
  page: number;
  pageCount: number;
  filters: ExpertHistoryFilters;
}) {
  const { lang, t } = useLanguage();
  const text = t.expertReview;

  function pageUrl(nextPage: number): string {
    const params = new URLSearchParams();
    params.set("page", String(nextPage));
    if (filters.crop !== "all") params.set("crop", filters.crop);
    if (filters.agreement !== "all") {
      params.set("agreement", filters.agreement);
    }
    if (filters.from) params.set("from", filters.from);
    if (filters.to) params.set("to", filters.to);
    return `/expert/history?${params.toString()}`;
  }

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

      <form
        method="get"
        className="grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <label className="space-y-1 text-sm font-semibold text-stone-800">
          <span>{text.filterCrop}</span>
          <select
            name="crop"
            defaultValue={filters.crop}
            className="min-h-12 w-full rounded-lg border border-stone-300 bg-white px-3 text-base"
          >
            <option value="all">{text.cropAll}</option>
            <option value="potato">{text.cropPotato}</option>
            <option value="tomato">{text.cropTomato}</option>
            <option value="maize">{text.cropMaize}</option>
          </select>
        </label>
        <label className="space-y-1 text-sm font-semibold text-stone-800">
          <span>{text.filterAgreement}</span>
          <select
            name="agreement"
            defaultValue={filters.agreement}
            className="min-h-12 w-full rounded-lg border border-stone-300 bg-white px-3 text-base"
          >
            <option value="all">{text.filterAllAnswers}</option>
            <option value="agreed">{text.filterAgreed}</option>
            <option value="disagreed">{text.filterDisagreed}</option>
          </select>
        </label>
        <label className="space-y-1 text-sm font-semibold text-stone-800">
          <span>{text.dateFrom}</span>
          <input
            type="date"
            name="from"
            max={filters.to}
            defaultValue={filters.from ?? ""}
            className="min-h-12 w-full rounded-lg border border-stone-300 bg-white px-3 text-base"
          />
        </label>
        <label className="space-y-1 text-sm font-semibold text-stone-800">
          <span>{text.dateTo}</span>
          <input
            type="date"
            name="to"
            min={filters.from}
            defaultValue={filters.to ?? ""}
            className="min-h-12 w-full rounded-lg border border-stone-300 bg-white px-3 text-base"
          />
        </label>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
          <button
            type="submit"
            className="inline-flex min-h-12 flex-1 items-center justify-center rounded-lg bg-forest px-4 font-semibold text-white hover:bg-forest-dark"
          >
            {text.applyFilters}
          </button>
          <Link
            href="/expert/history"
            className="inline-flex min-h-12 items-center justify-center rounded-lg border border-stone-300 px-4 font-semibold text-stone-700"
          >
            {text.clearFilters}
          </Link>
        </div>
      </form>

      {cases.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-6 text-center">
          <p className="font-semibold text-stone-800">
            {filters.crop !== "all" ||
            filters.agreement !== "all" ||
            filters.from ||
            filters.to
              ? text.historyFilteredEmpty
              : text.historyEmpty}
          </p>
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
                      {text.modelTopEstimate}:{" "}
                      {getDiseaseName(reviewCase.modelTopCode, lang)}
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
            href={pageUrl(Math.max(1, page - 1))}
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
            href={pageUrl(Math.min(pageCount, page + 1))}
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
