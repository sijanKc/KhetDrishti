"use client";

import {
  Calculator,
  Camera,
  Languages,
  ShieldCheck,
  UserCheck,
  Volume2,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

const FEATURE_ICONS = [
  Camera,
  Languages,
  ShieldCheck,
  Calculator,
  UserCheck,
  Volume2,
];

// Clean 2-column feature cards with unboxed icons and clear "Coming soon" tag for Nepali audio.
export function Features() {
  const { t } = useLanguage();

  return (
    <section
      id="features"
      className="border-y border-stone-200 bg-mint-soft/45 py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold text-stone-900 sm:text-3xl">
            {t.features.title}
          </h2>
          <p className="mt-2 text-base text-stone-600 sm:text-lg">
            {t.features.subtitle}
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {t.features.items.map((item, index) => {
            const Icon = FEATURE_ICONS[index] ?? Camera;
            return (
              <div
                key={item.title}
                className="rounded-xl border border-stone-200 bg-white p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <Icon className="h-6 w-6 shrink-0 text-forest" />
                  {item.comingSoon && (
                    <span className="border-b border-crimson text-xs font-semibold text-crimson">
                      {t.features.comingSoon}
                    </span>
                  )}
                </div>

                <h3 className="mt-4 text-lg font-bold text-stone-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-base leading-relaxed text-stone-700">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
