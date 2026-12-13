"use client";

import { Check } from "lucide-react";
import { CropIllustration } from "@/components/Crops";
import { useLanguage } from "@/components/LanguageProvider";
import type { ScanCrop } from "@/lib/scan-rules";

interface CropPickerProps {
  selectedCrop: ScanCrop | null;
  disabled?: boolean;
  onSelect: (crop: ScanCrop) => void;
}

const CROP_OPTIONS: ScanCrop[] = ["potato", "tomato", "maize"];

// Step 1: Three large selectable crop cards reusing the existing crop icons.
export function CropPicker({
  selectedCrop,
  disabled = false,
  onSelect,
}: CropPickerProps) {
  const { t } = useLanguage();
  const st = t.scan;

  return (
    <fieldset disabled={disabled} className="space-y-3">
      <legend className="text-base font-bold text-stone-900 sm:text-lg">
        {st.step1Label}
      </legend>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {CROP_OPTIONS.map((cropId) => {
          const isSelected = selectedCrop === cropId;
          const label = st.crops[cropId];

          return (
            <button
              key={cropId}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(cropId)}
              className={`relative flex min-h-20 items-center gap-3.5 rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-60 sm:flex-col sm:items-start sm:gap-3 ${
                isSelected
                  ? "border-forest bg-mint-soft ring-2 ring-forest"
                  : "border-stone-200 bg-white hover:border-forest/40 hover:bg-mint-soft/40"
              }`}
            >
              <CropIllustration id={cropId} />

              <div className="min-w-0 flex-1">
                <p className="text-lg font-bold text-stone-900">{label.name}</p>
                <p className="text-sm font-medium text-forest">
                  {label.secondary}
                </p>
              </div>

              {isSelected && (
                <span
                  aria-hidden="true"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest text-white sm:absolute sm:right-3 sm:top-3"
                >
                  <Check className="h-4 w-4" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
