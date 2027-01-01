"use client";

import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import type {
  FertilizerCrop,
  FertilizerReference,
} from "@/lib/fertilizer-norms";
import { formatAreaValue, type LandUnit } from "@/lib/land";

export type FertilizerApiResponse =
  | {
      status: "unverified";
      crop: FertilizerCrop;
      area: number;
      unit: LandUnit;
      areaHa: number;
      plotName: string | null;
    }
  | {
      status: "ready";
      crop: FertilizerCrop;
      area: number;
      unit: LandUnit;
      areaHa: number;
      plotName: string | null;
      norm: {
        n_kg_per_ha: number;
        p2o5_kg_per_ha: number;
        k2o_kg_per_ha: number;
        fym_t_per_ha: number | null;
        applicationNote: string | null;
        source: string | null;
        references: FertilizerReference[];
        reviewedBy: string | null;
      };
      result: {
        urea_kg: number;
        dap_kg: number;
        mop_kg: number;
        n_from_dap: number;
        dapCoversAllN: boolean;
        fym_tonnes: number | null;
      };
    };

function FertilizerDoseCard({
  label,
  amountKg,
  kgUnit,
  gramsUnit,
}: {
  label: string;
  amountKg: number;
  kgUnit: string;
  gramsUnit: string;
}) {
  const showGrams = amountKg > 0 && amountKg < 1;

  return (
    <article className="rounded-2xl border border-forest/20 bg-white p-5 shadow-xs">
      <h3 className="text-sm font-bold text-stone-700">{label}</h3>
      <p className="mt-2 text-3xl font-bold tracking-tight text-forest">
        {amountKg.toFixed(2)}{" "}
        <span className="text-base font-semibold text-stone-700">{kgUnit}</span>
      </p>
      {showGrams && (
        <p className="mt-1 text-sm font-medium text-stone-600">
          ({Math.round(amountKg * 1000)} {gramsUnit})
        </p>
      )}
    </article>
  );
}

export function FertilizerResults({
  response,
}: {
  response: FertilizerApiResponse | null;
}) {
  const { t } = useLanguage();
  const ft = t.dashboard.fertilizer;
  const farmUnits = t.dashboard.farm.units;

  if (!response) {
    return null;
  }

  if (response.status === "unverified") {
    return (
      <section aria-live="polite">
        <div
          role="status"
          className="rounded-2xl border border-amber-300 bg-amber-50 p-5 shadow-xs sm:p-6"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-amber-950">
                {ft.unverifiedTitle}
              </h2>
              <p className="text-sm leading-relaxed text-amber-900">
                {ft.unverifiedDesc}
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const cropName = t.scan.crops[response.crop].name;
  const unitLabel = farmUnits[response.unit];
  const { norm, result } = response;
  const reviewedBy = norm.reviewedBy?.trim();

  return (
    <section aria-live="polite" className="space-y-4">
      <div className="rounded-2xl border border-forest/15 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex items-center gap-2 text-forest">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <h2 className="text-lg font-bold text-stone-900 sm:text-xl">
            {ft.resultHeading}
          </h2>
        </div>

        <p className="mt-2 text-sm text-stone-700 sm:text-base">
          <span className="font-semibold text-stone-900">
            {response.plotName ? `${response.plotName} · ` : ""}
            {cropName}
          </span>{" "}
          — {ft.enteredAreaLabel}:{" "}
          <span className="font-semibold text-stone-900">
            {formatAreaValue(response.area)} {unitLabel}
          </span>{" "}
          <span className="text-stone-600">
            ({response.areaHa.toFixed(4)} {ft.hectareUnit})
          </span>
        </p>
      </div>

      {/* Three result cards: Urea, DAP, MOP */}
      <div className="grid gap-4 sm:grid-cols-3">
        <FertilizerDoseCard
          label={ft.ureaLabel}
          amountKg={result.urea_kg}
          kgUnit={ft.kgUnit}
          gramsUnit={ft.gramsUnit}
        />
        <FertilizerDoseCard
          label={ft.dapLabel}
          amountKg={result.dap_kg}
          kgUnit={ft.kgUnit}
          gramsUnit={ft.gramsUnit}
        />
        <FertilizerDoseCard
          label={ft.mopLabel}
          amountKg={result.mop_kg}
          kgUnit={ft.kgUnit}
          gramsUnit={ft.gramsUnit}
        />
      </div>

      {result.dapCoversAllN && (
        <div className="flex items-start gap-3 rounded-xl border border-forest/25 bg-mint-soft px-4 py-3 text-sm font-medium text-forest">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{ft.dapCoversAllNNote}</span>
        </div>
      )}

      {/* Norm used, optional FYM, source, and application note */}
      <div className="space-y-2.5 rounded-2xl border border-stone-200 bg-white p-5 text-sm text-stone-700 shadow-xs">
        <p className="font-bold text-stone-900">{ft.normUsedTitle}</p>
        <p className="font-medium text-stone-800">
          N: {norm.n_kg_per_ha} kg/ha · P₂O₅: {norm.p2o5_kg_per_ha} kg/ha · K₂O:{" "}
          {norm.k2o_kg_per_ha} kg/ha
        </p>

        {result.fym_tonnes !== null && norm.fym_t_per_ha !== null && (
          <p>
            <span className="font-semibold text-stone-900">{ft.fymLabel}:</span>{" "}
            {result.fym_tonnes.toFixed(2)} {ft.tonnesUnit} ({norm.fym_t_per_ha}{" "}
            t/ha)
          </p>
        )}

        {norm.source && (
          <p>
            <span className="font-semibold text-stone-900">
              {ft.sourceLabel}:
            </span>{" "}
            {norm.source}
          </p>
        )}

        {reviewedBy && (
          <p className="font-semibold text-forest">
            {ft.verifiedBy.replace("{name}", reviewedBy)}
          </p>
        )}

        {norm.applicationNote && (
          <p>
            <span className="font-semibold text-stone-900">
              {ft.applicationNoteLabel}:
            </span>{" "}
            {norm.applicationNote}
          </p>
        )}

        {norm.references.length > 0 && (
          <div>
            <p className="font-semibold text-stone-900">{ft.referencesTitle}</p>
            <ul className="mt-1 space-y-1">
              {norm.references.map((reference, index) => (
                <li key={`${reference.title}-${index}`}>
                  {reference.url ? (
                    <a
                      href={reference.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-forest underline underline-offset-2"
                    >
                      {reference.title}
                    </a>
                  ) : (
                    <span className="font-medium">{reference.title}</span>
                  )}{" "}
                  — {reference.publisher}
                  {reference.year ? ` · ${reference.year}` : ""}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
