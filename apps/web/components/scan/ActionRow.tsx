"use client";

import { RotateCcw, Sprout, UserCheck } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

interface ActionRowProps {
  hasTreatment: boolean;
  isTreatmentOpen?: boolean;
  onSeeTreatment: () => void;
  onAskExpert: () => void;
  onScanAnother: () => void;
}

// Three large farmer-friendly action buttons: See treatment, Ask an expert, Scan another photo.
export function ActionRow({
  hasTreatment,
  isTreatmentOpen = false,
  onSeeTreatment,
  onAskExpert,
  onScanAnother,
}: ActionRowProps) {
  const { t } = useLanguage();
  const rt = t.scan.result;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <button
        type="button"
        onClick={onSeeTreatment}
        disabled={!hasTreatment}
        aria-expanded={hasTreatment ? isTreatmentOpen : undefined}
        aria-controls={hasTreatment ? "treatment-panel" : undefined}
        className={`inline-flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl border-2 px-4 py-2 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:bg-stone-50 disabled:text-stone-500 ${
          isTreatmentOpen
            ? "border-forest bg-mint text-forest"
            : "border-stone-200 bg-white text-stone-800 hover:border-forest/40 hover:bg-mint-soft/50"
        }`}
      >
        <span className="inline-flex items-center gap-2">
          <Sprout aria-hidden="true" className="h-5 w-5 shrink-0" />
          <span>{rt.seeTreatmentBtn}</span>
        </span>
        {!hasTreatment && (
          <span className="text-xs font-medium text-stone-500">
            {rt.comingSoon}
          </span>
        )}
      </button>

      <button
        type="button"
        onClick={onAskExpert}
        className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-forest px-4 py-2 text-base font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
      >
        <UserCheck aria-hidden="true" className="h-5 w-5 shrink-0" />
        <span>{rt.askExpertBtn}</span>
      </button>

      <button
        type="button"
        onClick={onScanAnother}
        className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl border-2 border-forest bg-white px-4 py-2 text-base font-semibold text-forest transition-colors hover:bg-mint/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
      >
        <RotateCcw aria-hidden="true" className="h-5 w-5 shrink-0" />
        <span>{rt.scanAnotherBtn}</span>
      </button>
    </div>
  );
}
