"use client";

import { useLanguage } from "@/components/LanguageProvider";

// Clean segmented toggle ("नेपाली | English") with 48px touch height.
export function LanguageToggle() {
  const { lang, setLang, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t.nav.languageLabel}
      className="inline-flex min-h-12 items-center overflow-hidden rounded-lg border border-forest/25 bg-white"
    >
      <button
        type="button"
        onClick={() => setLang("ne")}
        aria-pressed={lang === "ne"}
        className={`min-h-12 px-3.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-forest ${
          lang === "ne"
            ? "bg-forest text-white"
            : "text-forest hover:bg-mint/60"
        }`}
      >
        नेपाली
      </button>
      <button
        type="button"
        onClick={() => setLang("en")}
        aria-pressed={lang === "en"}
        className={`min-h-12 border-l border-forest/20 px-3.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-forest ${
          lang === "en"
            ? "bg-forest text-white"
            : "text-forest hover:bg-mint/60"
        }`}
      >
        English
      </button>
    </div>
  );
}
