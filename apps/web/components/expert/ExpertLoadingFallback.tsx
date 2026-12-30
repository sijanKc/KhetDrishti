"use client";

import { useLanguage } from "@/components/LanguageProvider";

export function ExpertLoadingFallback() {
  const { t } = useLanguage();
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen items-center justify-center bg-mint-soft/45 px-4"
    >
      <p className="rounded-xl border border-forest/15 bg-white px-6 py-4 text-sm font-medium text-stone-600 shadow-xs">
        {t.expertReview.loading}
      </p>
    </div>
  );
}
