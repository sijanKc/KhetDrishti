"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Camera,
  ChevronRight,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { getDiseaseName } from "@/lib/disease-names";
import { formatDate } from "@/lib/format";

export interface HistoryRow {
  id: string;
  crop: string;
  topCode: string;
  topConfidence: number;
  uncertain: boolean;
  createdAt: string;
}

interface HistoryListViewProps {
  scans: HistoryRow[];
  page: number;
  totalPages: number;
}

function getCropName(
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

export function HistoryListView({
  scans,
  page,
  totalPages,
}: HistoryListViewProps) {
  const { lang, t } = useLanguage();
  const ht = t.dashboard.history;

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
          {ht.title}
        </h1>
        <div aria-hidden="true" className="mt-2.5 h-1 w-14 bg-crimson" />
        <p className="mt-3 text-base text-stone-600">{ht.subtitle}</p>
      </div>

      {scans.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center">
          <p className="text-lg font-bold text-stone-900">{ht.emptyTitle}</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-stone-600 sm:text-base">
            {ht.emptyDesc}
          </p>
          <Link
            href="/scan"
            className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-forest px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            <Camera className="h-5 w-5 shrink-0" />
            <span>{ht.startScanBtn}</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <ul className="divide-y divide-stone-200 overflow-hidden rounded-2xl border border-forest/15 bg-white shadow-xs">
            {scans.map((scan) => (
              <li key={scan.id}>
                <Link
                  href={`/dashboard/history/${scan.id}`}
                  className="flex min-h-20 items-center justify-between gap-4 px-4 py-4 transition-colors hover:bg-mint-soft/60 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-forest sm:px-6"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wide text-forest">
                        {getCropName(scan.crop, t.scan.crops)}
                      </span>
                      {scan.uncertain && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-900">
                          <AlertTriangle className="h-3 w-3 shrink-0 text-amber-700" />
                          <span>{ht.uncertainBadge}</span>
                        </span>
                      )}
                    </div>
                    <p className="truncate text-base font-bold text-stone-900">
                      {getDiseaseName(scan.topCode, lang)}
                    </p>
                    <p className="text-xs text-stone-500">
                      {formatDate(scan.createdAt, lang)}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <div className="text-right">
                      <p className="text-base font-bold text-forest">
                        {Math.round(scan.topConfidence * 100)}%
                      </p>
                      <p className="text-xs text-stone-500">
                        {ht.estimateLabel}
                      </p>
                    </div>
                    <ChevronRight className="h-5 w-5 text-stone-400" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          {totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="flex items-center justify-between gap-3 pt-2"
            >
              {page > 1 ? (
                <Link
                  href={`/dashboard/history?page=${page - 1}`}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-forest/30 bg-white px-4 text-sm font-semibold text-forest transition-colors hover:bg-mint/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0" />
                  <span>{ht.previousBtn}</span>
                </Link>
              ) : (
                <span className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-stone-200 bg-stone-100 px-4 text-sm font-semibold text-stone-400">
                  <ArrowLeft className="h-4 w-4 shrink-0" />
                  <span>{ht.previousBtn}</span>
                </span>
              )}

              <span className="text-sm font-medium text-stone-700">
                {ht.pageLabel} {page} {ht.ofLabel} {totalPages}
              </span>

              {page < totalPages ? (
                <Link
                  href={`/dashboard/history?page=${page + 1}`}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-forest/30 bg-white px-4 text-sm font-semibold text-forest transition-colors hover:bg-mint/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                >
                  <span>{ht.nextBtn}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
              ) : (
                <span className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-stone-200 bg-stone-100 px-4 text-sm font-semibold text-stone-400">
                  <span>{ht.nextBtn}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </span>
              )}
            </nav>
          )}
        </div>
      )}
    </div>
  );
}
