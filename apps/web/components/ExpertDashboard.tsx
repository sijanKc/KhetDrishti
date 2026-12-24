"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { ExpertFrame } from "@/components/expert/ExpertFrame";

interface ExpertCounts {
  pendingCases: number;
  myTakenCases: number;
  answeredToday: number;
  answeredTotal: number;
}

export function ExpertDashboard({
  name,
  lastLoginAt,
  counts,
}: {
  name: string;
  lastLoginAt: string | null;
  counts: ExpertCounts | null;
}) {
  const { lang, t } = useLanguage();
  const text = t.expertDashboard;

  return (
    <ExpertFrame name={name}>
      <div className="mx-auto max-w-4xl space-y-6">
        <section className="rounded-2xl border border-forest/15 bg-white p-6 shadow-xs sm:p-9">
          <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            {text.greetingPrefix}, {name}
          </h1>
          {lastLoginAt && (
            <p className="mt-3 text-sm text-stone-600">
              {text.lastLogin}: {formatMaskedDate(lastLoginAt, lang)}
            </p>
          )}
        </section>

        <section className="rounded-2xl border border-forest/15 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-stone-900">
                {text.casesTitle}
              </h2>
              <p className="mt-1 text-sm text-stone-600">{text.casesText}</p>
            </div>
            <Link
              href="/expert/queue"
              className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-lg bg-forest px-5 py-3 font-semibold text-white hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              {text.openQueue}
            </Link>
          </div>

          {counts ? (
            <dl className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                [text.pendingCases, counts.pendingCases],
                [text.myTakenCases, counts.myTakenCases],
                [text.answeredToday, counts.answeredToday],
                [text.answeredTotal, counts.answeredTotal],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl border border-stone-200 bg-mint-soft/40 p-4"
                >
                  <dt className="text-sm font-medium text-stone-600">{label}</dt>
                  <dd className="mt-1 text-2xl font-bold text-forest">{value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm font-medium text-crimson">
              {t.expertReview.queueLoadError}
            </p>
          )}
        </section>

        <Link
          href="/expert/password"
          className="inline-flex min-h-12 items-center justify-center rounded-lg border border-forest/30 bg-white px-5 py-3 font-semibold text-forest hover:bg-mint/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
        >
          {text.changePassword}
        </Link>
      </div>
    </ExpertFrame>
  );
}

function formatMaskedDate(value: string, lang: "ne" | "en"): string {
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return new Intl.DateTimeFormat(lang === "ne" ? "ne-NP" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}
