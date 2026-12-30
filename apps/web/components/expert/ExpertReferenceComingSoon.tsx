"use client";

import { useLanguage } from "@/components/LanguageProvider";

export function ExpertReferenceComingSoon({
  pendingCountFailed,
}: {
  pendingCountFailed: boolean;
}) {
  const { t } = useLanguage();
  return (
    <section className="rounded-2xl border border-dashed border-stone-300 bg-white p-6 sm:p-8">
      <h1 className="text-2xl font-bold text-stone-900">
        {t.expertReview.referenceTitle}
      </h1>
      {pendingCountFailed && (
        <p role="alert" aria-live="polite" className="mt-4 rounded-xl bg-red-50 p-4 font-medium text-crimson">
          {t.expertReview.pendingCountLoadError}
        </p>
      )}
      <p className="mt-3 text-stone-700">{t.expertReview.comingSoon}</p>
    </section>
  );
}
