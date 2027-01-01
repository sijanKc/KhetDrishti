"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import type { FertilizerCrop } from "@/lib/fertilizer-norms";

type ScanNormResponse =
  | { status: "unverified"; crop: FertilizerCrop }
  | {
      status: "ready";
      crop: FertilizerCrop;
      norm: {
        n_kg_per_ha: number;
        p2o5_kg_per_ha: number;
        k2o_kg_per_ha: number;
        fym_t_per_ha: number | null;
        applicationNote: string | null;
        references: Array<{
          title: string;
          publisher: string;
          year?: number;
          url?: string;
        }>;
        reviewedBy: string | null;
      };
    };

export function ScanFertilizerCard({ crop }: { crop: FertilizerCrop }) {
  const { t } = useLanguage();
  const text = t.scan.result;
  const [loadedNorm, setLoadedNorm] = useState<{
    crop: FertilizerCrop;
    response: ScanNormResponse | null;
    loadError: boolean;
  } | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadNorm() {
      try {
        const result = await fetch(
          `/api/fertilizer/norms/${encodeURIComponent(crop)}`,
          { cache: "no-store", signal: controller.signal }
        );
        if (!result.ok) {
          setLoadedNorm({ crop, response: null, loadError: true });
          return;
        }
        const data = (await result.json()) as ScanNormResponse;
        setLoadedNorm({ crop, response: data, loadError: false });
      } catch {
        if (!controller.signal.aborted) {
          setLoadedNorm({ crop, response: null, loadError: true });
        }
      }
    }

    void loadNorm();
    return () => controller.abort();
  }, [crop]);

  const currentLoad = loadedNorm?.crop === crop ? loadedNorm : null;
  const response = currentLoad?.response ?? null;
  const loadError = currentLoad?.loadError ?? false;

  return (
    <section
      aria-live="polite"
      className="rounded-[20px] border border-stone-200 bg-white p-5"
    >
      <h3 className="text-base font-bold text-stone-900">
        {text.fertilizerTitle}
      </h3>

      {loadError ? (
        <p role="alert" className="mt-2 text-sm text-crimson">
          {text.fertilizerLoadError}
        </p>
      ) : !response ? (
        <p className="mt-2 flex items-center gap-2 text-sm text-stone-600">
          <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
          {text.fertilizerLoading}
        </p>
      ) : response.status === "unverified" ? (
        <p
          role="status"
          className="mt-2 flex items-start gap-2 text-sm leading-relaxed text-amber-900"
        >
          <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
          {text.fertilizerNotVerified}
        </p>
      ) : (
        <div className="mt-3 space-y-2 text-sm text-stone-700">
          <div className="flex items-center gap-2 text-forest">
            <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0" />
            <p className="font-semibold">{text.fertilizerNormTitle}</p>
          </div>
          <p className="font-medium text-stone-900">
            N: {response.norm.n_kg_per_ha} kg/ha · P₂O₅:{" "}
            {response.norm.p2o5_kg_per_ha} kg/ha · K₂O:{" "}
            {response.norm.k2o_kg_per_ha} kg/ha
          </p>
          {response.norm.fym_t_per_ha !== null && (
            <p>
              <span className="font-semibold text-stone-900">
                {text.fertilizerFymLabel}:
              </span>{" "}
              {response.norm.fym_t_per_ha} t/ha
            </p>
          )}
          {response.norm.reviewedBy?.trim() && (
            <p className="font-semibold text-forest">
              {text.fertilizerVerifiedBy.replace(
                "{name}",
                response.norm.reviewedBy.trim()
              )}
            </p>
          )}
          {response.norm.applicationNote && (
            <p>
              <span className="font-semibold text-stone-900">
                {text.fertilizerApplicationNote}:
              </span>{" "}
              {response.norm.applicationNote}
            </p>
          )}
          <div>
            <p className="font-semibold text-stone-900">
              {text.fertilizerReferences}
            </p>
            <ul className="mt-1 space-y-1">
              {response.norm.references.map((reference, index) => (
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
        </div>
      )}
    </section>
  );
}
