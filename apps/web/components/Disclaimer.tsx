"use client";

import { useLanguage } from "@/components/LanguageProvider";

// Advisory notice reminding farmers to consult local agriculture technicians before applying chemicals.
export function Disclaimer() {
  const { t } = useLanguage();

  return (
    <section
      aria-label={t.disclaimer.label}
      className="border-t border-stone-200 bg-mint-soft/60 py-10"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="border-l-4 border-l-crimson bg-white px-5 py-4 shadow-xs sm:px-6 sm:py-5">
          <p className="text-xs font-bold uppercase tracking-wide text-crimson">
            {t.disclaimer.label}
          </p>
          <p className="mt-1.5 text-base font-medium leading-relaxed text-stone-800">
            {t.disclaimer.text}
          </p>
        </div>
      </div>
    </section>
  );
}
