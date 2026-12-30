"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ExpertLockCountdown } from "@/components/expert/ExpertLockCountdown";
import { useLanguage } from "@/components/LanguageProvider";
import { getDiseaseName } from "@/lib/disease-names";
import { getCropLabel } from "@/lib/review-data";

export interface ExpertMyCaseItem {
  id: string;
  crop: string;
  modelTopCode: string;
  modelConfidence: number;
  lockExpiresAt: string | null;
}

export function ExpertMyCasesList({
  cases,
  failed = false,
}: {
  cases: ExpertMyCaseItem[];
  failed?: boolean;
}) {
  const { lang, t } = useLanguage();
  const router = useRouter();
  const text = t.expertReview;
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function releaseCase(id: string) {
    if (busyId) return;
    setBusyId(id);
    setMessage(null);
    try {
      const response = await fetch(`/api/expert/cases/${id}/release`, {
        method: "POST",
      });
      if (!response.ok) {
        setMessage(text.releaseError);
        return;
      }
      setMessage(text.caseReleased);
      router.refresh();
    } catch {
      setMessage(text.releaseError);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
          {text.myCasesTitle}
        </h1>
      </header>
      {message && (
        <p role="status" aria-live="polite" className="rounded-xl bg-mint-soft p-3 font-medium text-forest">
          {message}
        </p>
      )}
      {failed ? (
        <p role="alert" aria-live="polite" className="rounded-xl bg-red-50 p-4 font-medium text-crimson">
          {text.myCasesLoadError}
        </p>
      ) : cases.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-stone-300 bg-white p-6 text-center font-medium text-stone-700">
          {text.myCasesEmpty}
        </p>
      ) : (
        <ul className="space-y-3">
          {cases.map((reviewCase) => (
            <li
              key={reviewCase.id}
              className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs sm:p-5"
            >
              <h2 className="font-bold text-stone-900">
                {getCropLabel(reviewCase.crop, t.scan.crops)}
              </h2>
              <p className="mt-1 text-sm text-stone-700">
                {getDiseaseName(reviewCase.modelTopCode, lang)} —{" "}
                {Math.round(reviewCase.modelConfidence * 100)}%
              </p>
              <p className="mt-2 text-sm text-stone-600">
                {text.lockExpires}:{" "}
                <ExpertLockCountdown until={reviewCase.lockExpiresAt} />
              </p>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <Link
                  href={`/expert/cases/${reviewCase.id}`}
                  className="inline-flex min-h-12 flex-1 items-center justify-center rounded-lg bg-forest px-4 py-3 font-semibold text-white hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                >
                  {text.review}
                </Link>
                <button
                  type="button"
                  onClick={() => releaseCase(reviewCase.id)}
                  disabled={busyId !== null}
                  className="inline-flex min-h-12 flex-1 items-center justify-center rounded-lg border border-forest/30 px-4 py-3 font-semibold text-forest hover:bg-mint-soft disabled:opacity-60"
                >
                  {busyId === reviewCase.id ? text.releasingCase : text.releaseCase}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
