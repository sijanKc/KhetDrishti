"use client";

import { Camera, ClipboardList, SearchCheck } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

const STEP_ICONS = [Camera, SearchCheck, ClipboardList];

// Three numbered steps separated cleanly with top rules instead of boxy template cards.
export function HowItWorks() {
  const { t } = useLanguage();

  return (
    <section id="how-it-works" className="bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold text-stone-900 sm:text-3xl">
            {t.howItWorks.title}
          </h2>
          <p className="mt-2 text-base text-stone-600 sm:text-lg">
            {t.howItWorks.subtitle}
          </p>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {t.howItWorks.steps.map((step, index) => {
            const Icon = STEP_ICONS[index] ?? Camera;
            return (
              <div
                key={step.number}
                className="border-t-2 border-forest pt-5"
              >
                <div className="flex items-center justify-between text-forest">
                  <span className="text-2xl font-bold tracking-tight">
                    {step.number}
                  </span>
                  <Icon className="h-5 w-5" />
                </div>

                <h3 className="mt-4 text-lg font-bold text-stone-900">
                  {step.title}
                </h3>
                <p className="mt-2 text-base leading-relaxed text-stone-700">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
