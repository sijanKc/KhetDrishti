"use client";

import Link from "next/link";
import { Camera, FileText } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

// Hero section with terraced hill & Himalayan silhouette SVG and a handcrafted sample result slip.
export function Hero() {
  const { t } = useLanguage();

  return (
    <section className="relative overflow-hidden border-b border-stone-200 bg-mint-soft/45 py-12 sm:py-16 lg:py-22">
      {/* Subtle low-contrast SVG of Himalayan peaks and terraced hillside fields */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 420"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-52 w-full text-forest sm:h-68"
      >
        <path
          d="M0 325 L190 190 L330 255 L510 125 L680 235 L860 110 L1040 225 L1220 150 L1440 250 L1440 420 L0 420 Z"
          fill="currentColor"
          opacity="0.035"
        />
        <path
          d="M0 320 Q360 265 720 310 T1440 295 L1440 420 L0 420 Z"
          fill="currentColor"
          opacity="0.045"
        />
        <path
          d="M0 355 Q380 315 760 350 T1440 340 L1440 420 L0 420 Z"
          fill="currentColor"
          opacity="0.055"
        />
        <path
          d="M0 390 Q420 365 840 390 T1440 380 L1440 420 L0 420 Z"
          fill="currentColor"
          opacity="0.065"
        />
      </svg>

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14">
        {/* Left side: clean direct headline, crimson accent line, subtext, and 48px+ action buttons */}
        <div className="lg:col-span-7">
          <h1 className="text-3xl font-bold leading-snug tracking-tight text-stone-900 sm:text-4xl lg:text-5xl">
            {t.hero.headline}
          </h1>

          {/* Small Nepali crimson underline accent */}
          <div
            aria-hidden="true"
            className="mt-4 h-1 w-16 bg-crimson"
          />

          <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-700 sm:text-lg">
            {t.hero.subtext}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link
              href="/scan"
              className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-lg bg-forest px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              <Camera className="h-5 w-5 shrink-0" />
              <span>{t.hero.primaryBtn}</span>
            </Link>

            <button
              type="button"
              disabled
              className="inline-flex min-h-12 cursor-not-allowed items-center justify-center gap-2.5 rounded-lg border border-stone-300 bg-stone-100 px-6 py-3.5 text-base font-semibold text-stone-500"
            >
              <FileText className="h-5 w-5 shrink-0" />
              <span>{t.hero.secondaryBtn}</span>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-stone-600">
                {t.hero.comingSoon}
              </span>
            </button>
          </div>
        </div>

        {/* Right side: clean paper-like field diagnosis preview card (illustrative only) */}
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-xl border border-forest/20 bg-white shadow-sm">
            {/* Top label strip */}
            <div className="flex items-center justify-between border-b border-stone-200 bg-mint/45 px-5 py-3">
              <span className="border-b-2 border-crimson pb-0.5 text-xs font-bold text-crimson">
                {t.hero.sampleBadge}
              </span>
              <span className="text-xs font-medium text-stone-600">
                {t.hero.sampleCaption}
              </span>
            </div>

            <div className="p-5 sm:p-6">
              {/* Handcrafted SVG illustration of an affected leaf next to crop & disease fields */}
              <div className="flex items-center gap-4 border-b border-stone-200 pb-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-forest/15 bg-mint-soft">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 64 64"
                    className="h-12 w-12"
                  >
                    <path
                      d="M14 48 C14 26 30 14 50 14 C50 34 38 50 16 50 Z"
                      fill="#DCFCE7"
                      stroke="#14532D"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M12 52 L44 20"
                      stroke="#14532D"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    {/* Illustrative leaf spots */}
                    <circle cx="31" cy="28" r="2.6" fill="#B91C1C" opacity="0.75" />
                    <circle cx="38" cy="34" r="2" fill="#B91C1C" opacity="0.65" />
                  </svg>
                </div>

                <div className="grid flex-1 grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-stone-500">
                      {t.hero.sampleCropLabel}
                    </p>
                    <p className="font-bold text-stone-900">
                      {t.hero.sampleCropValue}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-stone-500">
                      {t.hero.sampleDiseaseLabel}
                    </p>
                    <p className="font-bold text-forest">
                      {t.hero.sampleDiseaseValue}
                    </p>
                  </div>
                </div>
              </div>

              {/* Match bar without invented percentage */}
              <div className="border-b border-stone-200 py-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-stone-600">
                    {t.hero.sampleConfidenceLabel}
                  </span>
                  <span className="font-bold text-forest">
                    {t.hero.sampleConfidenceValue}
                  </span>
                </div>
                <div
                  aria-hidden="true"
                  className="mt-2 h-2 w-full overflow-hidden rounded-full bg-mint"
                >
                  <div className="h-full w-4/5 bg-forest" />
                </div>
              </div>

              {/* Ruled treatment and fertilizer lines */}
              <div className="divide-y divide-stone-200 text-sm">
                <div className="py-3.5">
                  <p className="text-xs font-bold uppercase tracking-wide text-forest">
                    {t.hero.sampleTreatmentLabel}
                  </p>
                  <p className="mt-1 leading-relaxed text-stone-700">
                    {t.hero.sampleTreatmentValue}
                  </p>
                </div>

                <div className="pt-3.5">
                  <p className="text-xs font-bold uppercase tracking-wide text-forest">
                    {t.hero.sampleFertilizerLabel}
                  </p>
                  <p className="mt-1 leading-relaxed text-stone-700">
                    {t.hero.sampleFertilizerValue}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
