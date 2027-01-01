"use client";

import { Check } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import type { ScanCrop } from "@/lib/scan-rules";

interface CropTilesProps {
  selectedCrop: ScanCrop | null;
  disabled?: boolean;
  onSelect: (crop: ScanCrop) => void;
}

const CROP_OPTIONS: ScanCrop[] = ["potato", "tomato", "maize"];

// Distinct inline SVG leaf icon for each supported crop (no emojis or images).
function CropLeafIcon({
  crop,
  selected,
}: {
  crop: ScanCrop;
  selected: boolean;
}) {
  const fill = selected ? "#DCFCE7" : "#F0FDF4";
  const stroke = "#14532D";

  if (crop === "potato") {
    // Compound potato leaf: rounded main leaflet with two small side leaflets.
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 48 48"
        className="h-11 w-11 shrink-0"
      >
        <path
          d="M24 8 C31 11 33 20 24 27 C15 20 17 11 24 8 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M19 30 C13 28 9 31 10 35 C14 37 19 35 21 31"
          fill={fill}
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M29 30 C35 28 39 31 38 35 C34 37 29 35 27 31"
          fill={fill}
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M24 12 V41 M24 20 L20 17 M24 20 L28 17"
          fill="none"
          stroke={stroke}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (crop === "tomato") {
    // Lobed tomato leaf silhouette with angled side veins.
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 48 48"
        className="h-11 w-11 shrink-0"
      >
        <path
          d="M24 7 C27 11 29 12 31 10 C32 14 35 16 37 16 C35 20 35 23 38 25 C34 27 33 30 34 33 C30 32 27 33 24 37 C21 33 18 32 14 33 C15 30 14 27 10 25 C13 23 13 20 11 16 C13 16 16 14 17 10 C19 12 21 11 24 7 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path
          d="M24 12 V42 M24 20 L16 16 M24 20 L32 16 M24 27 L16 25 M24 27 L32 25"
          fill="none"
          stroke={stroke}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // Maize leaf: long arched narrow blade with parallel midrib.
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      className="h-11 w-11 shrink-0"
    >
      <path
        d="M14 40 C13 24 21 11 36 8 C34 22 28 34 14 40 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M12 42 C18 30 24 20 34 10"
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M17 31 C21 25 25 19 30 13 M21 33 C25 27 29 21 32 15"
        fill="none"
        stroke={stroke}
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.65"
      />
    </svg>
  );
}

// Step 1: Three large selectable crop tiles with distinct leaf icons and check badge.
export function CropTiles({
  selectedCrop,
  disabled = false,
  onSelect,
}: CropTilesProps) {
  const { t } = useLanguage();
  const st = t.scan;

  return (
    <fieldset disabled={disabled} className="space-y-3">
      <legend className="text-lg font-bold text-stone-900">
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
              className={`relative flex min-h-20 items-center gap-3.5 rounded-[20px] p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-60 sm:flex-col sm:items-center sm:gap-2.5 sm:py-5 sm:text-center ${
                isSelected
                  ? "border-[3px] border-forest bg-mint-soft shadow-xs"
                  : "border-2 border-stone-200 bg-white hover:border-forest/45 hover:bg-mint-soft/40"
              }`}
            >
              <CropLeafIcon crop={cropId} selected={isSelected} />

              <div className="min-w-0 flex-1 sm:flex-none">
                <p className="text-lg font-bold leading-snug text-stone-900">
                  {label.name}
                </p>
                <p className="text-sm font-medium text-forest">
                  {label.secondary}
                </p>
              </div>

              {isSelected && (
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest text-white shadow-xs sm:absolute sm:right-3 sm:top-3"
                >
                  <Check className="h-4 w-4" strokeWidth={2.75} />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
