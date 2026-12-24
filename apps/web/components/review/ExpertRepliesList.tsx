"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { formatDate } from "@/lib/format";
import { getCropLabel } from "@/lib/review-data";
import { CaseStatusBadge, type ReviewCaseStatus } from "@/components/review/CaseStatusBadge";

export interface FarmerReviewCaseListItem {
  id: string;
  crop: string;
  status: ReviewCaseStatus;
  createdAt: string;
}

export function ExpertRepliesLoadError() {
  const { t } = useLanguage();
  return <>{t.expertReview.repliesLoadError}</>;
}

export function ExpertRepliesList({
  cases,
  page,
  pageCount,
}: {
  cases: FarmerReviewCaseListItem[];
  page: number;
  pageCount: number;
}) {
  const { lang, t } = useLanguage();
  const text = t.expertReview;

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
          {text.repliesTitle}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          {text.repliesSubtitle}
        </p>
      </header>

      {cases.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-6 text-center">
          <p className="font-semibold text-stone-800">{text.repliesEmpty}</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {cases.map((reviewCase) => (
            <li key={reviewCase.id}>
              <Link
                href={`/dashboard/expert-replies/${reviewCase.id}`}
                className="flex min-h-20 flex-col gap-3 rounded-xl border border-stone-200 bg-white p-4 transition-colors hover:border-forest/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-bold text-stone-900">
                    {getCropLabel(reviewCase.crop, t.scan.crops)}
                  </p>
                  <p className="mt-1 text-sm text-stone-600">
                    {text.sentOn}: {formatDate(reviewCase.createdAt, lang)}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <CaseStatusBadge status={reviewCase.status} />
                  <ArrowRight className="h-5 w-5 shrink-0 text-forest" aria-hidden="true" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {pageCount > 1 && (
        <nav
          aria-label={text.repliesTitle}
          className="flex items-center justify-between gap-3 rounded-xl bg-white p-3"
        >
          <Link
            href={`/dashboard/expert-replies?page=${Math.max(1, page - 1)}`}
            aria-disabled={page <= 1}
            tabIndex={page <= 1 ? -1 : 0}
            className={`inline-flex min-h-11 items-center rounded-lg px-3 font-semibold ${
              page <= 1 ? "pointer-events-none text-stone-400" : "text-forest"
            }`}
          >
            {text.previous}
          </Link>
          <span className="text-sm text-stone-600">
            {text.page} {page} / {pageCount}
          </span>
          <Link
            href={`/dashboard/expert-replies?page=${Math.min(pageCount, page + 1)}`}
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
