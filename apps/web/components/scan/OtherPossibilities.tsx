"use client";

import { ChevronDown } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { getDiseaseName } from "@/lib/disease-names";
import type { PredictionItem } from "@/lib/scan-rules";

interface OtherPossibilitiesProps {
  items: PredictionItem[];
}

// Collapsed-by-default <details> section listing the runner-up guesses with small bars.
export function OtherPossibilities({ items }: OtherPossibilitiesProps) {
  const { lang, t } = useLanguage();
  const rt = t.scan.result;
  const others = items.slice(0, 2);

  if (others.length === 0) {
    return null;
  }

  return (
    <details className="group rounded-[20px] border border-stone-200 bg-white">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-[20px] px-5 py-3 text-base font-bold text-stone-800 transition-colors hover:bg-mint-soft/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest [&::-webkit-details-marker]:hidden">
        <span>
          {rt.otherPossibilities.replace("{count}", String(others.length))}
        </span>
        <ChevronDown
          aria-hidden="true"
          className="h-5 w-5 shrink-0 text-forest transition-transform group-open:rotate-180"
        />
      </summary>

      <ul className="space-y-3 border-t border-stone-100 px-5 py-4">
        {others.map((item) => {
          const percent = Math.round(
            Math.max(0, Math.min(1, item.confidence)) * 100
          );

          return (
            <li key={item.code} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-base font-medium text-stone-800">
                  {getDiseaseName(item.code, lang)}
                </span>
                <span className="shrink-0 text-sm font-medium text-stone-600">
                  {percent}%
                </span>
              </div>
              <div
                aria-hidden="true"
                className="h-2 w-full overflow-hidden rounded-full bg-mint"
              >
                <div
                  className="h-full rounded-full bg-forest/50"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <p className="text-xs text-stone-500">
                {rt.systemGuessLabel.replace("{percent}", String(percent))}
              </p>
            </li>
          );
        })}
      </ul>
    </details>
  );
}
