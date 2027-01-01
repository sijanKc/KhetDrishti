"use client";

import Link from "next/link";
import { AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { DailyScansChart } from "@/components/admin/overview/DailyScansChart";
import type { AdminOverviewData } from "@/lib/admin-overview";
import { getDiseaseName } from "@/lib/disease-names";

interface OverviewViewProps {
  data: AdminOverviewData;
}

export function OverviewView({ data }: OverviewViewProps) {
  const { lang, t } = useLanguage();
  const ot = t.admin.overview;
  const { counts } = data;

  const statCards = [
    {
      label: ot.cards.farmers,
      caption: ot.cards.farmersCaption,
      value: counts.farmers,
      href: "/admin/farmers",
    },
    {
      label: ot.cards.activeFarmers,
      caption: ot.cards.activeFarmersCaption,
      value: counts.activeFarmers,
      href: "/admin/farmers",
    },
    {
      label: ot.cards.experts,
      caption: ot.cards.expertsCaption,
      value: counts.experts,
      href: "/admin/experts",
    },
    {
      label: ot.cards.scans,
      caption: ot.cards.scansCaption,
      value: counts.scans,
      href: "/admin/statistics",
    },
    {
      label: ot.cards.scansLast7Days,
      caption: ot.cards.scansLast7DaysCaption,
      value: counts.scansLast7Days,
      href: "/admin/statistics",
    },
    {
      label: ot.cards.plots,
      caption: ot.cards.plotsCaption,
      value: counts.plots,
      href: "/admin/farmers",
    },
  ];

  const cropOrder = ["potato", "tomato", "maize"] as const;
  const cropMap = new Map(
    (data.scansByCrop ?? []).map((item) => [item.crop, item.count])
  );
  const maxCropCount = Math.max(
    1,
    ...cropOrder.map((c) => cropMap.get(c) ?? 0)
  );
  const totalCropScans = cropOrder.reduce(
    (sum, c) => sum + (cropMap.get(c) ?? 0),
    0
  );

  const totalScans = counts.scans ?? 0;
  const uncertainPct =
    counts.uncertainScans !== null && totalScans > 0
      ? Math.round((counts.uncertainScans / totalScans) * 100)
      : 0;

  const attentionItems: Array<{
    key: string;
    label: string;
    value: string;
    href: string;
  }> = [];

  if (counts.deactivatedFarmers !== null && counts.deactivatedFarmers > 0) {
    attentionItems.push({
      key: "deactivated",
      label: ot.needsAttention.deactivatedFarmers,
      value: String(counts.deactivatedFarmers),
      href: "/admin/farmers",
    });
  }
  if (counts.mustChangePassword !== null && counts.mustChangePassword > 0) {
    attentionItems.push({
      key: "password",
      label: ot.needsAttention.mustChangePassword,
      value: String(counts.mustChangePassword),
      href: "/admin/farmers",
    });
  }
  if (
    counts.pendingResetRequests !== null &&
    counts.pendingResetRequests > 0
  ) {
    attentionItems.push({
      key: "resetRequests",
      label: ot.needsAttention.pendingResetRequests,
      value: String(counts.pendingResetRequests),
      href: "/admin/reset-requests",
    });
  }
  if (data.mlStatus === "offline") {
    attentionItems.push({
      key: "ml",
      label: ot.needsAttention.mlService,
      value: ot.needsAttention.offline,
      href: "/admin/system",
    });
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* 1. Header line */}
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">
            {ot.title}
          </h1>
          <p className="mt-1 text-sm text-stone-600">{ot.subtitle}</p>
        </div>
        <p className="text-sm font-medium text-stone-600">
          {data.todayKathmandu}
        </p>
      </div>

      {/* 2. Stat cards */}
      <section aria-label={ot.title}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {statCards.map((card) => (
            <Link
              key={card.label}
              href={card.href}
              className="group rounded-xl border border-stone-200 bg-white p-5 shadow-xs transition-colors hover:border-[#14532D]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
            >
              <p className="text-sm font-semibold text-stone-700 group-hover:text-[#14532D]">
                {card.label}
              </p>
              <p className="mt-2 text-3xl font-bold tracking-tight text-[#14532D]">
                {card.value === null ? ot.notAvailable : card.value}
              </p>
              <p className="mt-1 text-xs text-stone-500">{card.caption}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Daily scans chart */}
      <DailyScansChart buckets={data.dailyScans} />

      {/* 4 & 5. Scans by crop + Top 5 diseases */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
          <h2 className="text-lg font-bold text-stone-900">
            {ot.byCrop.title}
          </h2>
          {data.scansByCrop === null ? (
            <p className="mt-3 text-sm text-stone-500">{ot.notAvailable}</p>
          ) : totalCropScans === 0 ? (
            <p className="mt-4 rounded-lg bg-stone-50 px-4 py-6 text-center text-sm text-stone-600">
              {ot.byCrop.empty}
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {cropOrder.map((crop) => {
                const count = cropMap.get(crop) ?? 0;
                const widthPct = Math.round((count / maxCropCount) * 100);
                return (
                  <div key={crop}>
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-stone-800">
                        {ot.byCrop.crops[crop]}
                      </span>
                      <span className="font-semibold text-stone-900">
                        {count}
                      </span>
                    </div>
                    <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-stone-100">
                      <div
                        className="h-full rounded-full bg-[#14532D]"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
          <h2 className="text-lg font-bold text-stone-900">
            {ot.topDiseases.title}
          </h2>
          {data.topDiseases === null ? (
            <p className="mt-3 text-sm text-stone-500">{ot.notAvailable}</p>
          ) : data.topDiseases.length === 0 ? (
            <p className="mt-4 rounded-lg bg-stone-50 px-4 py-6 text-center text-sm text-stone-600">
              {ot.topDiseases.empty}
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-stone-100">
              {data.topDiseases.map((item) => {
                const share =
                  totalScans > 0
                    ? Math.round((item.count / totalScans) * 100)
                    : 0;
                return (
                  <li
                    key={item.code}
                    className="flex items-center justify-between gap-3 py-2.5 text-sm"
                  >
                    <span className="font-medium text-stone-800">
                      {getDiseaseName(item.code, lang)}
                    </span>
                    <span className="shrink-0 font-semibold text-stone-900">
                      {item.count}{" "}
                      <span className="font-normal text-stone-500">
                        ({share}%)
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* 6 & 7. Uncertain scans + New farmers */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
          <h2 className="text-lg font-bold text-stone-900">
            {ot.uncertain.title}
          </h2>
          {counts.uncertainScans === null ? (
            <p className="mt-3 text-sm text-stone-500">{ot.notAvailable}</p>
          ) : (
            <>
              <p className="mt-2 text-3xl font-bold tracking-tight text-[#14532D]">
                {uncertainPct}%{" "}
                <span className="text-base font-medium text-stone-600">
                  ({counts.uncertainScans} {ot.uncertain.ofTotal} {totalScans})
                </span>
              </p>
              <p className="mt-2 text-xs text-stone-600">
                {ot.uncertain.note}
              </p>
            </>
          )}
        </section>

        <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
          <h2 className="text-lg font-bold text-stone-900">
            {ot.newFarmers.title}
          </h2>
          {counts.newFarmersLast7Days === null ? (
            <p className="mt-3 text-sm text-stone-500">{ot.notAvailable}</p>
          ) : (
            <>
              <p className="mt-2 text-3xl font-bold tracking-tight text-[#14532D]">
                {counts.newFarmersLast7Days}
              </p>
              <p className="mt-1 text-xs text-stone-500">
                {ot.newFarmers.caption}
              </p>
            </>
          )}
        </section>
      </div>

      {/* 8 & 9. Recent activity + Needs attention */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
          <h2 className="text-lg font-bold text-stone-900">
            {ot.recentActivity.title}
          </h2>
          <div className="mt-4 flex items-center gap-3 rounded-lg bg-stone-50 px-4 py-4 text-sm font-medium text-stone-700">
            <Clock className="h-4 w-4 shrink-0 text-[#14532D]" />
            <span>{ot.recentActivity.comingSoon}</span>
          </div>
        </section>

        <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
          <h2 className="text-lg font-bold text-stone-900">
            {ot.needsAttention.title}
          </h2>
          <div className="mt-3 flex items-center justify-between text-xs text-stone-600">
            <span>{ot.needsAttention.mlService}</span>
            <span
              className={`font-semibold ${
                data.mlStatus === "online"
                  ? "text-[#14532D]"
                  : "text-crimson"
              }`}
            >
              {data.mlStatus === "online"
                ? ot.needsAttention.online
                : ot.needsAttention.offline}
            </span>
          </div>

          {attentionItems.length === 0 ? (
            <div className="mt-3 flex items-center gap-2.5 rounded-lg bg-stone-50 px-4 py-3 text-sm font-medium text-[#14532D]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{ot.needsAttention.allClear}</span>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-stone-100">
              {attentionItems.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-[#14532D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
                  >
                    <span className="flex items-center gap-2 font-medium text-stone-800">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                      {item.label}
                    </span>
                    <span className="font-semibold text-stone-900">
                      {item.value}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* 10. Footer note */}
      <p className="pt-2 text-xs text-stone-500">{ot.footerNote}</p>
    </div>
  );
}
