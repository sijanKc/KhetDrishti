"use client";

import { Check } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

export type ScanStepNumber = 1 | 2 | 3;

interface StepStripProps {
  currentStep: ScanStepNumber;
  hasCrop: boolean;
  hasPhoto: boolean;
  isResult: boolean;
}

// Compact 3-step progress indicator: 1 Crop, 2 Photo, 3 Result.
export function StepStrip({
  currentStep,
  hasCrop,
  hasPhoto,
  isResult,
}: StepStripProps) {
  const { t } = useLanguage();
  const labels = t.scan.steps;

  const steps: Array<{ num: ScanStepNumber; label: string; done: boolean }> = [
    { num: 1, label: labels.crop, done: hasCrop || isResult },
    { num: 2, label: labels.photo, done: (hasCrop && hasPhoto) || isResult },
    { num: 3, label: labels.result, done: isResult },
  ];

  return (
    <nav aria-label={labels.ariaLabel} className="mb-5">
      <ol className="flex items-center gap-2 sm:gap-3">
        {steps.map((step, index) => {
          const isCurrent = step.num === currentStep;
          const isFilled = step.done || isCurrent;

          return (
            <li
              key={step.num}
              aria-current={isCurrent ? "step" : undefined}
              className="flex min-w-0 flex-1 items-center gap-2"
            >
              <div className="flex shrink-0 items-center gap-2">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                    step.done
                      ? "bg-forest text-white"
                      : isCurrent
                        ? "border-2 border-forest bg-mint text-forest"
                        : "border border-stone-300 bg-white text-stone-500"
                  }`}
                >
                  {step.done && !isCurrent ? (
                    <Check aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    step.num
                  )}
                </span>
                <span
                  className={`text-sm sm:text-base ${
                    isFilled
                      ? "font-bold text-forest"
                      : "font-medium text-stone-500"
                  }`}
                >
                  {step.label}
                </span>
              </div>

              {index < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`h-0.5 flex-1 rounded-full transition-colors ${
                    step.done ? "bg-forest" : "bg-stone-200"
                  }`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
