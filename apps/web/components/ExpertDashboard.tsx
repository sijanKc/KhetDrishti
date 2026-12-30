"use client";

import Link from "next/link";
import { ExpertFrame } from "@/components/expert/ExpertFrame";
import { ExpertLockCountdown } from "@/components/expert/ExpertLockCountdown";
import { useLanguage } from "@/components/LanguageProvider";
import { getDiseaseName } from "@/lib/disease-names";
import { getCropLabel } from "@/lib/review-data";

interface ExpertCounts {
  pendingCases: number;
  myTakenCases: number;
  answeredToday: number;
  answeredTotal: number;
  agreed: number;
  disagreed: number;
  averageMinutes: number | null;
}

interface DashboardCase {
  id: string;
  crop: string;
  modelTopCode: string;
  modelConfidence: number;
  lockExpiresAt: string | null;
}

export function ExpertDashboard({
  name,
  counts,
  urgentCases,
  activeCases,
}: {
  name: string;
  counts: ExpertCounts | null;
  urgentCases: DashboardCase[];
  activeCases: DashboardCase[];
}) {
  const { lang, t } = useLanguage();
  const text = t.expertDashboard;
  const reviewText = t.expertReview;

  return (
    <ExpertFrame name={name} pendingCount={counts?.pendingCases ?? null}>
    <div className="space-y-6">
      <header className="rounded-2xl border border-forest/15 bg-white p-5 shadow-xs sm:p-7">
        <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
          {text.greetingPrefix}, {name}
        </h1>
        <p className="mt-2 text-sm text-stone-600">{reviewText.overviewTitle}</p>
      </header>

      {counts ? (
        <section aria-label={text.overview}>
          <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {[
              [text.pendingCases, counts.pendingCases],
              [text.myTakenCases, counts.myTakenCases],
              [text.answeredToday, counts.answeredToday],
              [text.answeredTotal, counts.answeredTotal],
              [reviewText.agreed, counts.agreed],
              [reviewText.disagreed, counts.disagreed],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs"
              >
                <dt className="text-sm font-medium text-stone-600">{label}</dt>
                <dd className="mt-1 text-3xl font-bold tabular-nums text-forest">
                  {value}
                </dd>
              </div>
            ))}
            <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs sm:col-span-2 xl:col-span-1">
              <dt className="text-sm font-medium text-stone-600">
                {text.averageAnswerTime}
              </dt>
              <dd className="mt-1 text-lg font-bold text-forest">
                {counts.averageMinutes === null
                  ? text.notEnoughData
                  : `${counts.averageMinutes.toFixed(1)} ${reviewText.averageMinutes}`}
              </dd>
            </div>
          </dl>
        </section>
      ) : (
        <p role="alert" aria-live="polite" className="rounded-xl bg-red-50 p-4 font-medium text-crimson">
          {reviewText.queueLoadError}
        </p>
      )}

      {counts && (
      <section className="rounded-2xl border border-forest/15 bg-white p-5 shadow-xs sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-stone-900">{text.nextUrgentCases}</h2>
          <Link
            href="/expert/queue"
            className="inline-flex min-h-12 items-center justify-center rounded-lg bg-forest px-4 py-3 font-semibold text-white hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            {text.openQueue}
          </Link>
        </div>
        {urgentCases.length === 0 ? (
          <p className="mt-4 rounded-xl bg-mint-soft/50 p-4 text-stone-700">
            {text.noUrgentCases}
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-stone-200">
            {urgentCases.map((reviewCase) => (
              <li
                key={reviewCase.id}
                className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
              >
                <div>
                  <p className="font-bold text-stone-900">
                    {getCropLabel(reviewCase.crop, t.scan.crops)}
                  </p>
                  <p className="mt-1 text-sm text-stone-600">
                    {getDiseaseName(reviewCase.modelTopCode, lang)} ·{" "}
                    {Math.round(reviewCase.modelConfidence * 100)}%
                  </p>
                </div>
                <Link
                  href={`/expert/cases/${reviewCase.id}`}
                  className="inline-flex min-h-12 items-center justify-center rounded-lg border border-forest/30 px-4 py-2 font-semibold text-forest hover:bg-mint-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                >
                  {text.review}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      )}

      {counts && (
      <section className="rounded-2xl border border-forest/15 bg-white p-5 shadow-xs sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-stone-900">{text.myActiveCases}</h2>
          <Link
            href="/expert/my-cases"
            className="inline-flex min-h-11 items-center font-semibold text-forest underline underline-offset-4"
          >
            {text.myCases}
          </Link>
        </div>
        {activeCases.length === 0 ? (
          <p className="mt-4 rounded-xl bg-mint-soft/50 p-4 text-stone-700">
            {text.noActiveCases}
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-stone-200">
            {activeCases.map((reviewCase) => (
              <li
                key={reviewCase.id}
                className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
              >
                <div>
                  <p className="font-bold text-stone-900">
                    {getCropLabel(reviewCase.crop, t.scan.crops)}
                  </p>
                  <p className="mt-1 text-sm text-stone-600">
                    {text.remainingLock}:{" "}
                    <ExpertLockCountdown until={reviewCase.lockExpiresAt} />
                  </p>
                </div>
                <Link
                  href={`/expert/cases/${reviewCase.id}`}
                  className="inline-flex min-h-12 items-center justify-center rounded-lg border border-forest/30 px-4 py-2 font-semibold text-forest hover:bg-mint-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                >
                  {text.review}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      )}
    </div>
    </ExpertFrame>
  );
}
