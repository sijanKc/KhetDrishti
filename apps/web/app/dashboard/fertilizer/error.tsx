"use client";

import { AlertTriangle } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

export default function FertilizerCalculatorError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useLanguage();
  const ft = t.dashboard.fertilizer;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div
        role="alert"
        className="rounded-2xl border border-crimson/30 bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="flex items-center gap-3 text-crimson">
          <AlertTriangle className="h-6 w-6 shrink-0" />
          <h1 className="text-xl font-bold text-stone-900">
            {ft.pageErrorTitle}
          </h1>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-stone-600 sm:text-base">
          {ft.pageErrorDesc}
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-5 inline-flex min-h-12 items-center justify-center rounded-xl bg-forest px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
        >
          {ft.retryBtn}
        </button>
      </div>
    </div>
  );
}
