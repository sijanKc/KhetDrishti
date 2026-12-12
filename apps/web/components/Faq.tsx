"use client";

import { ChevronDown } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

// Clean ruled FAQ accordion built with native <details> and <summary> elements.
export function Faq() {
  const { t } = useLanguage();

  return (
    <section id="faq" className="bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold text-stone-900 sm:text-3xl">
            {t.faq.title}
          </h2>
          <p className="mt-2 text-base text-stone-600 sm:text-lg">
            {t.faq.subtitle}
          </p>
        </div>

        <div className="mt-8 divide-y divide-stone-200 border-y border-stone-200">
          {t.faq.items.map((item) => (
            <details key={item.question} className="group py-2">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-2 text-base font-semibold text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest sm:text-lg">
                <span>{item.question}</span>
                <ChevronDown className="h-5 w-5 shrink-0 text-forest transition-transform group-open:rotate-180" />
              </summary>
              <p className="pb-4 pt-1 text-base leading-relaxed text-stone-700">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
