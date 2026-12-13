"use client";

import { AlertTriangle } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

// Yellow warning banner shown when confidence or crop match is below threshold.
export function UncertainBanner() {
  const { t } = useLanguage();

  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-xl border border-amber-400 bg-amber-50 px-4 py-3.5 text-amber-950"
    >
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
      <p className="text-sm font-semibold leading-relaxed sm:text-base">
        {t.scan.result.uncertainBanner}
      </p>
    </div>
  );
}
