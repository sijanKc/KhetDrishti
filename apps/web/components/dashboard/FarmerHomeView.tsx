"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  Calendar,
  Camera,
  MessageSquareText,
  Stethoscope,
} from "lucide-react";
import { Disclaimer } from "@/components/Disclaimer";
import { useLanguage } from "@/components/LanguageProvider";
import { getDiseaseName } from "@/lib/disease-names";
import { formatDate } from "@/lib/format";
import type { UserRole } from "@/lib/roles";

export interface LastScanSummary {
  id: string;
  crop: string;
  topCode: string;
  topConfidence: number;
  uncertain: boolean;
  createdAt: string;
}

interface FarmerHomeViewProps {
  name: string;
  role: UserRole;
  totalScans: number;
  monthScans: number;
  lastScan: LastScanSummary | null;
}

function getCropLabel(
  crop: string,
  crops: {
    potato: { name: string };
    tomato: { name: string };
    maize: { name: string };
  }
): string {
  if (crop === "potato" || crop === "tomato" || crop === "maize") {
    return crops[crop].name;
  }
  return crop;
}

export function FarmerHomeView({
  name,
  role,
  totalScans,
  monthScans,
  lastScan,
}: FarmerHomeViewProps) {
  const { lang, t } = useLanguage();
  const dt = t.dashboard;
  const ht = dt.home;

  const comingSoonItems = [
    { key: "treatment" as const, icon: Stethoscope },
    { key: "fertilizer" as const, icon: Calculator },
    { key: "calendar" as const, icon: Calendar },
  ];

  return (
    <div className="space-y-6">
      <div className="mx-auto max-w-5xl space-y-6 px-4 pt-6 sm:px-6 sm:pt-8">
        {/* Greeting + role badge */}
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            {dt.greetingPrefix}, {name}
          </h1>
          <span className="inline-flex items-center rounded-full bg-mint px-3 py-1 text-xs font-bold uppercase tracking-wide text-forest">
            {dt.roles[role]}
          </span>
        </div>

        <Link
          href="/dashboard/expert-replies"
          className="group flex min-h-20 items-center justify-between gap-4 rounded-2xl border border-forest/20 bg-white p-5 shadow-xs transition-colors hover:border-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest sm:p-6"
        >
          <div className="flex items-center gap-4">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-mint text-forest">
              <MessageSquareText className="h-6 w-6" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-lg font-bold text-stone-900">
                {ht.expertRepliesTitle}
              </span>
              <span className="mt-1 block text-sm text-stone-600">
                {ht.expertRepliesDesc}
              </span>
            </span>
          </div>
          <ArrowRight className="h-5 w-5 shrink-0 text-forest transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>

        {/* Big primary card: New scan */}
        <Link
          href="/scan"
          className="group block rounded-2xl bg-forest p-6 text-white shadow-xs transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest sm:p-8"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
                <Camera className="h-6 w-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {ht.newScanTitle}
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-mint sm:text-base">
                {ht.newScanDesc}
              </p>
            </div>
            <span className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 text-base font-bold text-forest transition-transform group-hover:translate-x-0.5">
              <span>{ht.newScanBtn}</span>
              <ArrowRight className="h-5 w-5 shrink-0" />
            </span>
          </div>
        </Link>

        {/* Last scan + real scan stats */}
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="rounded-2xl border border-forest/15 bg-white p-5 shadow-xs lg:col-span-2 sm:p-6">
            <h2 className="text-lg font-bold text-stone-900">
              {ht.lastScanTitle}
            </h2>

            {lastScan ? (
              <Link
                href={`/dashboard/history/${lastScan.id}`}
                className="mt-4 block rounded-xl border border-stone-200 bg-mint-soft/50 p-4 transition-colors hover:border-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-forest">
                      {getCropLabel(lastScan.crop, t.scan.crops)}
                    </p>
                    <p className="mt-1 text-lg font-bold text-stone-900">
                      {getDiseaseName(lastScan.topCode, lang)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {lastScan.uncertain && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-700" />
                        <span>{ht.uncertainBadge}</span>
                      </span>
                    )}
                    <span className="rounded-full bg-mint px-2.5 py-0.5 text-sm font-bold text-forest">
                      {Math.round(lastScan.topConfidence * 100)}%
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-sm text-stone-600">
                  <span>{formatDate(lastScan.createdAt, lang)}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-forest">
                    <span>{ht.viewDetails}</span>
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-stone-300 bg-stone-50 p-5 text-sm text-stone-600">
                <p className="font-semibold text-stone-800">
                  {ht.lastScanEmpty}
                </p>
                <p className="mt-1">{ht.lastScanEmptyHint}</p>
              </div>
            )}

            <p className="mt-3 text-xs text-stone-500">{ht.photosNotSaved}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-1">
            <div className="rounded-2xl border border-forest/15 bg-white p-5 shadow-xs">
              <p className="text-sm font-medium text-stone-600">
                {ht.statsThisMonth}
              </p>
              <p className="mt-2 text-3xl font-bold text-forest">
                {monthScans}
              </p>
            </div>

            <div className="rounded-2xl border border-forest/15 bg-white p-5 shadow-xs">
              <p className="text-sm font-medium text-stone-600">
                {ht.statsTotal}
              </p>
              <p className="mt-2 text-3xl font-bold text-stone-900">
                {totalScans}
              </p>
            </div>
          </div>
        </div>

        {/* Photo tips card (static guidance) */}
        <div className="rounded-2xl border border-forest/15 bg-white p-5 shadow-xs sm:p-6">
          <h2 className="text-lg font-bold text-forest">{t.scan.tipsTitle}</h2>
          <ul className="mt-3 grid gap-2 text-sm text-stone-700 sm:grid-cols-2 sm:text-base">
            {t.scan.tips.map((tip) => (
              <li key={tip} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-2 h-2 w-2 shrink-0 rounded-full bg-forest"
                />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Disabled Coming soon tiles */}
        <section aria-labelledby="coming-soon-heading" className="space-y-3">
          <h2
            id="coming-soon-heading"
            className="text-lg font-bold text-stone-900"
          >
            {ht.comingSoonTitle}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {comingSoonItems.map(({ key, icon: Icon }) => {
              const tile = ht.comingSoonTiles[key];
              if (key === "calendar" || key === "fertilizer") {
                const href =
                  key === "calendar"
                    ? "/dashboard/calendar"
                    : "/dashboard/fertilizer";
                return (
                  <Link
                    key={key}
                    href={href}
                    className="group flex flex-col justify-between rounded-xl border border-forest/25 bg-white p-4 shadow-xs transition-colors hover:border-forest hover:bg-mint-soft/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Icon className="h-5 w-5 shrink-0 text-forest" />
                        <span className="inline-flex items-center gap-1 rounded-full bg-mint px-2.5 py-0.5 text-xs font-semibold text-forest">
                          <span>{ht.openBadge}</span>
                          <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                      <h3 className="mt-3 text-base font-bold text-stone-900">
                        {tile.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-stone-600">
                        {tile.desc}
                      </p>
                    </div>
                  </Link>
                );
              }
              return (
                <div
                  key={key}
                  aria-disabled="true"
                  className="rounded-xl border border-stone-200 bg-stone-100/80 p-4 text-stone-500"
                >
                  <div className="flex items-start justify-between gap-2">
                    <Icon className="h-5 w-5 shrink-0 text-stone-400" />
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-stone-600">
                      {dt.comingSoonBadge}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-stone-700">
                    {tile.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-stone-500">
                    {tile.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <Disclaimer />
    </div>
  );
}
