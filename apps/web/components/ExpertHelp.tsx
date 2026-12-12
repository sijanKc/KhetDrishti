"use client";

import { Check } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

// Grounded mint section explaining how uncertain cases are forwarded to an agriculture expert.
export function ExpertHelp() {
  const { t } = useLanguage();

  return (
    <section className="border-y border-forest/15 bg-mint/55 py-14 sm:py-18">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="text-2xl font-bold text-stone-900 sm:text-3xl">
            {t.expertHelp.title}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-stone-800 sm:text-lg">
            {t.expertHelp.description}
          </p>
        </div>

        <ul className="divide-y divide-forest/15 rounded-xl border border-forest/20 bg-white px-5 lg:col-span-5">
          <li className="flex items-start gap-3 py-4">
            <Check className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
            <span className="text-base font-medium text-stone-800">
              {t.expertHelp.pointOne}
            </span>
          </li>
          <li className="flex items-start gap-3 py-4">
            <Check className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
            <span className="text-base font-medium text-stone-800">
              {t.expertHelp.pointTwo}
            </span>
          </li>
        </ul>
      </div>
    </section>
  );
}
