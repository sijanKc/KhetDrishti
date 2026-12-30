"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { getDiseaseName } from "@/lib/disease-names";
import { getCropLabel } from "@/lib/review-data";

export interface ExpertQueueItem {
  id: string;
  crop: string;
  province: string | null;
  district: string | null;
  modelTopCode: string;
  modelConfidence: number;
  waitHours: number;
  priority: number;
}

export interface ExpertQueueFilters {
  page: number;
  crop: "all" | "potato" | "tomato" | "maize";
  priority: "all" | "high" | "medium" | "low";
  waiting: "any" | "1h" | "6h" | "24h";
}

export function ExpertQueueLoadError() {
  const { t } = useLanguage();
  return <>{t.expertReview.queueLoadError}</>;
}

function priorityClass(priority: number): string {
  if (priority >= 0.6) {
    return "bg-red-100 text-red-900";
  }
  if (priority >= 0.35) {
    return "bg-amber-100 text-amber-900";
  }
  return "bg-mint text-forest";
}

export function ExpertQueueList({
  cases,
  page,
  pageCount,
  filters,
  updatedAt,
}: {
  cases: ExpertQueueItem[];
  page: number;
  pageCount: number;
  filters: ExpertQueueFilters;
  updatedAt: string;
}) {
  const { lang, t } = useLanguage();
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const text = t.expertReview;

  function pageUrl(nextPage: number): string {
    const params = new URLSearchParams();
    params.set("page", String(nextPage));
    if (filters.crop !== "all") params.set("crop", filters.crop);
    if (filters.priority !== "all") params.set("priority", filters.priority);
    if (filters.waiting !== "any") params.set("waiting", filters.waiting);
    return `/expert/queue?${params.toString()}`;
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
          {text.queueTitle}
        </h1>
        <p className="mt-2 text-sm text-stone-600">{text.queueSubtitle}</p>
      </header>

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
          <span>{text.filterPriority}</span>
          <select
            name="priority"
            defaultValue={filters.priority}
            className="min-h-12 w-full rounded-lg border border-stone-300 bg-white px-3 text-base"
          >
            <option value="all">{text.priorityAll}</option>
            <option value="high">{text.priorityHigh}</option>
            <option value="medium">{text.priorityMedium}</option>
            <option value="low">{text.priorityLow}</option>
          </select>
        </label>
        <label className="space-y-1 text-sm font-semibold text-stone-800">
          <span>{text.filterWaiting}</span>
          <select
            name="waiting"
            defaultValue={filters.waiting}
            className="min-h-12 w-full rounded-lg border border-stone-300 bg-white px-3 text-base"
          >
            <option value="any">{text.filterAny}</option>
            <option value="1h">{text.waitingOneHour}</option>
            <option value="6h">{text.waitingSixHours}</option>
            <option value="24h">{text.waitingTwentyFourHours}</option>
          </select>
        </label>
        <div className="flex items-end gap-2">
          <button
            type="submit"
            className="inline-flex min-h-12 flex-1 items-center justify-center rounded-lg bg-forest px-4 font-semibold text-white hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            {text.applyFilters}
          </button>
          <Link
            href="/expert/queue"
            className="inline-flex min-h-12 items-center justify-center rounded-lg border border-stone-300 px-3 font-semibold text-stone-700"
          >
            {text.clearFilters}
          </Link>
        </div>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 text-sm text-stone-600">
        <p>
          {text.queueUpdatedAt}:{" "}
          {new Intl.DateTimeFormat(lang === "ne" ? "ne-NP" : "en-US", {
            dateStyle: "medium",
            timeStyle: "short",
          }).format(new Date(updatedAt))}
        </p>
        <button
          type="button"
          onClick={() => startRefresh(() => router.refresh())}
          disabled={refreshing}
          aria-live="polite"
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-forest/30 px-4 font-semibold text-forest hover:bg-mint-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
        >
          {refreshing ? text.queueRefreshing : text.queueRefresh}
        </button>
      </div>

      {cases.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-6 text-center">
          <p className="font-semibold text-stone-800">
            {filters.crop !== "all" ||
            filters.priority !== "all" ||
            filters.waiting !== "any"
              ? text.queueFilteredEmpty
              : text.queueEmpty}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {cases.map((reviewCase) => {
            const priorityLabel =
              reviewCase.priority >= 0.6
                ? text.priorityHigh
                : reviewCase.priority >= 0.35
                  ? text.priorityMedium
                  : text.priorityLow;
            const location =
              [reviewCase.province, reviewCase.district]
                .filter((part): part is string => Boolean(part))
                .join(" · ") || text.locationUnavailable;
            return (
              <li
                key={reviewCase.id}
                className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-forest">
                      {getCropLabel(reviewCase.crop, t.scan.crops)}
                    </p>
                    <h2 className="mt-1 text-lg font-bold text-stone-900">
                      {getDiseaseName(reviewCase.modelTopCode, lang)}
                    </h2>
                  </div>
                  <span
                    className={`inline-flex min-h-8 items-center rounded-full px-3 py-1 text-xs font-bold ${priorityClass(reviewCase.priority)}`}
                  >
                    {text.priority}: {priorityLabel}
                  </span>
                </div>
                <dl className="mt-3 grid gap-2 text-sm text-stone-700 sm:grid-cols-2">
                  <div>
                    <dt className="font-semibold">{text.location}</dt>
                    <dd>{location}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold">{text.modelTop1}</dt>
                    <dd>
                      {getDiseaseName(reviewCase.modelTopCode, lang)} —{" "}
                      {Math.round(reviewCase.modelConfidence * 100)}%
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold">{text.waiting}</dt>
                    <dd>
                      {reviewCase.waitHours.toFixed(1)} {text.hours}
                    </dd>
                  </div>
                </dl>
                <Link
                  href={`/expert/cases/${reviewCase.id}`}
                  className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-forest px-4 py-3 font-semibold text-white hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest sm:w-auto"
                >
                  {text.review}
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {pageCount > 1 && (
        <nav
          aria-label={text.queueTitle}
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
