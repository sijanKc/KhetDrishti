"use client";

import { useLanguage } from "@/components/LanguageProvider";
import type { DiseaseInfoLevel } from "@/lib/disease-info-level";

interface VerifiedBadgeProps {
  level: Exclude<DiseaseInfoLevel, "NONE">;
}

export function VerifiedBadge({ level }: VerifiedBadgeProps) {
  const { t } = useLanguage();
  const tt = t.scan.treatment;
  const verified = level === "VERIFIED";

  return (
    <span
      className={`inline-flex max-w-full items-start gap-2 rounded-xl border px-3.5 py-2 text-sm font-bold leading-relaxed ${
        verified
          ? "border-forest/30 bg-mint text-forest"
          : "border-amber-300 bg-amber-50 text-amber-950"
      }`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="mt-0.5 h-4 w-4 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z" />
        {verified && <path d="M9 12l2 2 4-4" />}
      </svg>
      <span>{verified ? tt.verifiedBadge : tt.sourcedBadge}</span>
    </span>
  );
}
