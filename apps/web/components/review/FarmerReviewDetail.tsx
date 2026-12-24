"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import { Disclaimer } from "@/components/Disclaimer";
import { CaseStatusBadge, type ReviewCaseStatus } from "@/components/review/CaseStatusBadge";
import { formatDate } from "@/lib/format";
import { getDiseaseName } from "@/lib/disease-names";

/* eslint-disable @next/next/no-img-element -- signed storage URLs use a runtime host. */

export interface FarmerReviewDetailData {
  id: string;
  crop: string;
  modelTopCode: string;
  modelConfidence: number;
  farmerNote: string | null;
  photoUrl: string;
  status: ReviewCaseStatus;
  expertLabel: string | null;
  expertAdvice: string | null;
  needMorePhotos: boolean;
  createdAt: string;
}

export function FarmerReviewDetail({
  reviewCase,
}: {
  reviewCase: FarmerReviewDetailData;
}) {
  const { lang, t } = useLanguage();
  const router = useRouter();
  const text = t.expertReview;
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(false);
  const [deleted, setDeleted] = useState(false);

  async function deleteCase() {
    if (deleting) {
      return;
    }
    setDeleting(true);
    setError(false);
    try {
      const response = await fetch(`/api/cases/${reviewCase.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        setError(true);
        return;
      }
      setDeleted(true);
      router.refresh();
    } catch {
      setError(true);
    } finally {
      setDeleting(false);
    }
  }

  if (deleted) {
    return (
      <>
        <div className="rounded-2xl border border-forest/20 bg-white p-6">
          <p role="status" aria-live="polite" className="font-semibold text-forest">
            {text.caseDeleted}
          </p>
          <Link
            href="/dashboard/expert-replies"
            className="mt-4 inline-flex min-h-12 items-center font-semibold text-forest underline underline-offset-4"
          >
            {text.backToReplies}
          </Link>
        </div>
        <p className="rounded-xl border-l-4 border-l-amber-500 bg-amber-50 p-4 text-sm leading-relaxed text-stone-800">
          {text.farmerDisclaimer}
        </p>
        <Disclaimer />
      </>
    );
  }

  return (
    <>
      <article className="space-y-5 rounded-2xl border border-forest/15 bg-white p-5 shadow-xs sm:p-7">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <Link
              href="/dashboard/expert-replies"
              className="inline-flex min-h-10 items-center text-sm font-semibold text-forest underline underline-offset-4"
            >
              {text.backToReplies}
            </Link>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-stone-900">
              {text.caseDetailsTitle}
            </h1>
          </div>
          <CaseStatusBadge status={reviewCase.status} />
        </header>

        <p className="text-sm text-stone-600">
          {text.sentOn}: {formatDate(reviewCase.createdAt, lang)}
        </p>

        <section className="grid gap-5 sm:grid-cols-2">
          <div>
            <h2 className="font-bold text-stone-900">{text.casePhoto}</h2>
            <img
              src={reviewCase.photoUrl}
              alt={text.casePhoto}
              className="mt-2 max-h-[28rem] w-full rounded-xl border border-stone-200 object-contain"
            />
          </div>

          <div className="space-y-4">
            <section>
              <h2 className="font-bold text-stone-900">{text.modelTop1}</h2>
              <p className="mt-1 text-stone-700">
                {getDiseaseName(reviewCase.modelTopCode, lang)} —{" "}
                {Math.round(reviewCase.modelConfidence * 100)}%
              </p>
            </section>
            <section>
              <h2 className="font-bold text-stone-900">{text.farmerNote}</h2>
              <p className="mt-1 whitespace-pre-wrap text-stone-700">
                {reviewCase.farmerNote || text.noNote}
              </p>
            </section>
            {reviewCase.status === "ANSWERED" && (
              <section className="rounded-xl border border-forest/20 bg-mint-soft/60 p-4">
                <h2 className="font-bold text-stone-900">{text.expertLabel}</h2>
                <p className="mt-1 font-semibold text-forest">
                  {reviewCase.expertLabel === "unknown"
                    ? t.expertReview.unknownLabel
                    : reviewCase.expertLabel
                      ? getDiseaseName(reviewCase.expertLabel, lang)
                      : t.expertReview.unknownLabel}
                </p>
                <h3 className="mt-4 font-bold text-stone-900">
                  {text.expertAdvice}
                </h3>
                <p className="mt-1 whitespace-pre-wrap leading-relaxed text-stone-700">
                  {reviewCase.expertAdvice}
                </p>
                {reviewCase.needMorePhotos && (
                  <p className="mt-3 rounded-lg bg-white px-3 py-2 text-sm font-medium text-stone-700">
                    {text.needMorePhotosNote}
                  </p>
                )}
              </section>
            )}
          </div>
        </section>

        {confirming ? (
          <div className="space-y-3 rounded-xl border border-amber-300 bg-amber-50 p-4">
            <p className="font-semibold text-stone-900">{text.confirmDeleteCase}</p>
            {error && (
              <p role="alert" aria-live="polite" className="text-sm font-medium text-crimson">
                {text.deleteCaseError}
              </p>
            )}
            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={deleteCase}
                disabled={deleting}
                className="inline-flex min-h-12 items-center justify-center rounded-lg bg-crimson px-4 py-3 font-semibold text-white disabled:opacity-60"
              >
                {deleting ? text.deletingCase : text.confirmDelete}
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirming(false);
                  setError(false);
                }}
                disabled={deleting}
                className="inline-flex min-h-12 items-center justify-center rounded-lg border border-stone-300 px-4 py-3 font-semibold text-stone-700"
              >
                {text.cancelDelete}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="inline-flex min-h-12 items-center justify-center rounded-lg border border-crimson/50 px-4 py-3 font-semibold text-crimson hover:bg-red-50"
          >
            {text.deleteCase}
          </button>
        )}
      </article>

      <p className="rounded-xl border-l-4 border-l-amber-500 bg-amber-50 p-4 text-sm leading-relaxed text-stone-800">
        {text.farmerDisclaimer}
      </p>
      <Disclaimer />
    </>
  );
}

export function FarmerReviewLoadError() {
  const { t } = useLanguage();
  return <>{t.expertReview.caseLoadError}</>;
}
