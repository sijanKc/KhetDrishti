"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertTriangle, Calculator, Info, Loader2 } from "lucide-react";
import { Disclaimer } from "@/components/Disclaimer";
import {
  type FertilizerApiResponse,
  FertilizerResults,
} from "@/components/fertilizer/FertilizerResults";
import { useLanguage } from "@/components/LanguageProvider";
import type { FertilizerCrop } from "@/lib/fertilizer-norms";
import { formatAreaValue, LAND_UNITS, type LandUnit } from "@/lib/land";
import {
  extractFieldErrors,
  fertilizerManualSchema,
  SCAN_CROPS,
} from "@/lib/validation";

export interface SavedPlotOption {
  id: string;
  name: string;
  crop: string;
  area: number;
  unit: string;
}

type CalculatorErrorKey =
  | "plotRequired"
  | "plotCropRequired"
  | "plotAreaInvalid"
  | "plotUnitRequired"
  | "plotNotFound"
  | "serverError"
  | "networkError";

const KNOWN_CALCULATOR_ERRORS = new Set<string>([
  "plotRequired",
  "plotCropRequired",
  "plotAreaInvalid",
  "plotUnitRequired",
  "plotNotFound",
]);

function isValidCrop(value: string): value is FertilizerCrop {
  return (SCAN_CROPS as readonly string[]).includes(value);
}

function isValidUnit(value: string): value is LandUnit {
  return (LAND_UNITS as readonly string[]).includes(value);
}

export function FertilizerCalculatorView({
  plots,
  initialPlotId,
  plotsLoadError = false,
}: {
  plots: SavedPlotOption[];
  initialPlotId?: string;
  plotsLoadError?: boolean;
}) {
  const { t } = useLanguage();
  const ft = t.dashboard.fertilizer;
  const farmUnits = t.dashboard.farm.units;

  const matchedPlot =
    (initialPlotId ? plots.find((p) => p.id === initialPlotId) : undefined) ??
    plots[0];

  const [mode, setMode] = useState<"plot" | "manual">(
    matchedPlot ? "plot" : "manual"
  );
  const [selectedPlotId, setSelectedPlotId] = useState<string>(
    matchedPlot?.id ?? ""
  );

  const [crop, setCrop] = useState<FertilizerCrop>(
    matchedPlot && isValidCrop(matchedPlot.crop) ? matchedPlot.crop : "potato"
  );
  const [area, setArea] = useState<string>(
    matchedPlot ? String(matchedPlot.area) : ""
  );
  const [unit, setUnit] = useState<LandUnit>(
    matchedPlot && isValidUnit(matchedPlot.unit) ? matchedPlot.unit : "ropani"
  );

  const [fieldErrors, setFieldErrors] = useState<
    Record<string, CalculatorErrorKey>
  >({});
  const [statusError, setStatusError] = useState<CalculatorErrorKey | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);
  const [response, setResponse] = useState<FertilizerApiResponse | null>(null);

  const selectedPlot = plots.find((p) => p.id === selectedPlotId) ?? null;

  function handleModeSwitch(nextMode: "plot" | "manual") {
    setMode(nextMode);
    setFieldErrors({});
    setStatusError(null);
    setResponse(null);
  }

  function handlePlotChange(nextId: string) {
    setSelectedPlotId(nextId);
    setFieldErrors({});
    setStatusError(null);
    setResponse(null);

    const found = plots.find((p) => p.id === nextId);
    if (found) {
      if (isValidCrop(found.crop)) {
        setCrop(found.crop);
      }
      setArea(String(found.area));
      if (isValidUnit(found.unit)) {
        setUnit(found.unit);
      }
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) {
      return;
    }

    setFieldErrors({});
    setStatusError(null);

    let payload:
      | { mode: "plot"; plotId: string }
      | { mode: "manual"; crop: FertilizerCrop; area: number; unit: LandUnit };

    if (mode === "plot") {
      if (!selectedPlotId) {
        setFieldErrors({ plotId: "plotRequired" });
        return;
      }
      payload = { mode: "plot", plotId: selectedPlotId };
    } else {
      const parsedArea = area.trim() === "" ? Number.NaN : Number(area);
      const manualParsed = fertilizerManualSchema.safeParse({
        mode: "manual",
        crop,
        area: parsedArea,
        unit,
      });

      if (!manualParsed.success) {
        const rawErrors = extractFieldErrors(manualParsed.error);
        const nextErrors: Record<string, CalculatorErrorKey> = {};
        for (const [key, val] of Object.entries(rawErrors)) {
          if (KNOWN_CALCULATOR_ERRORS.has(val)) {
            nextErrors[key] = val as CalculatorErrorKey;
          }
        }
        setFieldErrors(nextErrors);
        return;
      }
      payload = manualParsed.data;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/fertilizer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => null)) as
        | (FertilizerApiResponse & {
            code?: string;
            fieldErrors?: Record<string, string>;
          })
        | {
            code?: string;
            fieldErrors?: Record<string, string>;
          }
        | null;

      if (!res.ok) {
        if (data?.code === "plotNotFound") {
          setStatusError("plotNotFound");
        } else if (data?.fieldErrors) {
          const nextErrors: Record<string, CalculatorErrorKey> = {};
          for (const [key, val] of Object.entries(data.fieldErrors)) {
            if (KNOWN_CALCULATOR_ERRORS.has(val)) {
              nextErrors[key] = val as CalculatorErrorKey;
            }
          }
          setFieldErrors(nextErrors);
          if (Object.keys(nextErrors).length === 0) {
            setStatusError("serverError");
          }
        } else {
          setStatusError("serverError");
        }
        return;
      }

      if (data && "status" in data) {
        setResponse(data);
      } else {
        setStatusError("serverError");
      }
    } catch {
      setStatusError("networkError");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="mx-auto max-w-4xl space-y-6 px-4 pt-6 sm:px-6 sm:pt-8">
        <header className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            {ft.title}
          </h1>
          <div aria-hidden="true" className="h-1 w-14 bg-crimson" />
          <p className="text-sm leading-relaxed text-stone-600 sm:text-base">
            {ft.subtitle}
          </p>
        </header>

        {plotsLoadError && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-crimson/30 bg-red-50 px-4 py-3 text-sm font-medium text-crimson"
          >
            <Info className="mt-0.5 h-5 w-5 shrink-0" />
            <span>{ft.plotsLoadError}</span>
          </div>
        )}

        {/* Mode selector + input form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-6 rounded-2xl border border-forest/15 bg-white p-5 shadow-xs sm:p-6"
        >
          {/* Mode A vs Mode B */}
          <div
            role="group"
            aria-label={ft.title}
            className="grid grid-cols-2 gap-3"
          >
            <button
              type="button"
              aria-pressed={mode === "plot"}
              onClick={() => handleModeSwitch("plot")}
              className={`min-h-12 rounded-xl border px-4 py-2.5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
                mode === "plot"
                  ? "border-forest bg-mint text-forest"
                  : "border-stone-300 bg-white text-stone-700 hover:bg-mint-soft"
              }`}
            >
              {ft.modePlot}
            </button>
            <button
              type="button"
              aria-pressed={mode === "manual"}
              onClick={() => handleModeSwitch("manual")}
              className={`min-h-12 rounded-xl border px-4 py-2.5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
                mode === "manual"
                  ? "border-forest bg-mint text-forest"
                  : "border-stone-300 bg-white text-stone-700 hover:bg-mint-soft"
              }`}
            >
              {ft.modeManual}
            </button>
          </div>

          {mode === "plot" ? (
            plots.length === 0 ? (
              <div className="rounded-xl border border-dashed border-stone-300 bg-stone-50 p-5 text-center">
                <p className="text-base font-bold text-stone-900">
                  {ft.noPlotsTitle}
                </p>
                <p className="mt-1 text-sm text-stone-600">{ft.noPlotsDesc}</p>
                <Link
                  href="/dashboard/farm"
                  className="mt-4 inline-flex min-h-12 items-center justify-center rounded-xl border border-forest bg-white px-4 py-2 text-sm font-semibold text-forest transition-colors hover:bg-mint-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                >
                  {ft.goToFarmLink}
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="fertilizer-plot"
                    className="block text-sm font-semibold text-stone-800"
                  >
                    {ft.selectPlotLabel}
                  </label>
                  <select
                    id="fertilizer-plot"
                    value={selectedPlotId}
                    onChange={(e) => handlePlotChange(e.target.value)}
                    disabled={submitting}
                    aria-invalid={Boolean(fieldErrors.plotId)}
                    className={`mt-1.5 min-h-12 w-full rounded-lg border bg-white px-3.5 py-2.5 text-base text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:opacity-60 ${
                      fieldErrors.plotId ? "border-crimson" : "border-stone-300"
                    }`}
                  >
                    {plots.map((plot) => {
                      const cropLabel = isValidCrop(plot.crop)
                        ? t.scan.crops[plot.crop].name
                        : plot.crop;
                      const unitLabel = isValidUnit(plot.unit)
                        ? farmUnits[plot.unit]
                        : plot.unit;
                      return (
                        <option key={plot.id} value={plot.id}>
                          {plot.name} — {cropLabel} · {formatAreaValue(plot.area)}{" "}
                          {unitLabel}
                        </option>
                      );
                    })}
                  </select>
                  {fieldErrors.plotId && (
                    <p
                      role="alert"
                      className="mt-1.5 text-sm font-medium text-crimson"
                    >
                      {ft.errors[fieldErrors.plotId]}
                    </p>
                  )}
                </div>

                {selectedPlot && (
                  <div className="rounded-xl border border-forest/20 bg-mint-soft/60 px-4 py-3 text-sm text-stone-800">
                    <p className="text-xs font-bold uppercase tracking-wide text-forest">
                      {ft.selectedPlotSummary}
                    </p>
                    <p className="mt-1 font-semibold text-stone-900">
                      {isValidCrop(selectedPlot.crop)
                        ? t.scan.crops[selectedPlot.crop].name
                        : selectedPlot.crop}{" "}
                      · {formatAreaValue(selectedPlot.area)}{" "}
                      {isValidUnit(selectedPlot.unit)
                        ? farmUnits[selectedPlot.unit]
                        : selectedPlot.unit}
                    </p>
                  </div>
                )}
              </div>
            )
          ) : (
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="fertilizer-crop"
                  className="block text-sm font-semibold text-stone-800"
                >
                  {ft.cropLabel} <span className="text-crimson">*</span>
                </label>
                <select
                  id="fertilizer-crop"
                  value={crop}
                  onChange={(e) => {
                    setCrop(e.target.value as FertilizerCrop);
                    setFieldErrors({});
                    setResponse(null);
                  }}
                  disabled={submitting}
                  className="mt-1.5 min-h-12 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-base text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:opacity-60"
                >
                  {SCAN_CROPS.map((cropKey) => (
                    <option key={cropKey} value={cropKey}>
                      {t.scan.crops[cropKey].name}
                    </option>
                  ))}
                </select>
                {fieldErrors.crop && (
                  <p
                    role="alert"
                    className="mt-1.5 text-sm font-medium text-crimson"
                  >
                    {ft.errors[fieldErrors.crop]}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="fertilizer-area"
                  className="block text-sm font-semibold text-stone-800"
                >
                  {ft.areaLabel} <span className="text-crimson">*</span>
                </label>
                <input
                  id="fertilizer-area"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  min="0.01"
                  max="10000"
                  value={area}
                  onChange={(e) => {
                    setArea(e.target.value);
                    setFieldErrors({});
                  }}
                  placeholder={ft.areaPlaceholder}
                  disabled={submitting}
                  aria-invalid={Boolean(fieldErrors.area)}
                  className={`mt-1.5 min-h-12 w-full rounded-lg border bg-white px-3.5 py-2.5 text-base text-stone-900 placeholder:text-stone-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:opacity-60 ${
                    fieldErrors.area ? "border-crimson" : "border-stone-300"
                  }`}
                />
                {fieldErrors.area && (
                  <p
                    role="alert"
                    className="mt-1.5 text-sm font-medium text-crimson"
                  >
                    {ft.errors[fieldErrors.area]}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="fertilizer-unit"
                  className="block text-sm font-semibold text-stone-800"
                >
                  {ft.unitLabel} <span className="text-crimson">*</span>
                </label>
                <select
                  id="fertilizer-unit"
                  value={unit}
                  onChange={(e) => {
                    setUnit(e.target.value as LandUnit);
                    setFieldErrors({});
                  }}
                  disabled={submitting}
                  className="mt-1.5 min-h-12 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-base text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:opacity-60"
                >
                  {LAND_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {farmUnits[u]}
                    </option>
                  ))}
                </select>
                {fieldErrors.unit && (
                  <p
                    role="alert"
                    className="mt-1.5 text-sm font-medium text-crimson"
                  >
                    {ft.errors[fieldErrors.unit]}
                  </p>
                )}
              </div>
            </div>
          )}

          {statusError && (
            <p
              role="alert"
              className="rounded-lg border-l-4 border-l-crimson bg-red-50 px-4 py-3 text-sm font-semibold text-crimson"
            >
              {ft.errors[statusError]}
            </p>
          )}

          {(mode === "manual" || plots.length > 0) && (
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-forest px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:opacity-70 sm:w-auto"
            >
              {submitting ? (
                <Loader2 className="h-5 w-5 shrink-0 animate-spin" />
              ) : (
                <Calculator className="h-5 w-5 shrink-0" />
              )}
              <span>{submitting ? ft.calculatingBtn : ft.calculateBtn}</span>
            </button>
          )}
        </form>

        <FertilizerResults response={response} />

        {/* Always-visible general estimate and disease-care notes */}
        <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5 text-sm leading-relaxed text-stone-700 shadow-xs">
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
            <p>{ft.soilTestNote}</p>
          </div>
          <div className="flex items-start gap-3 border-t border-stone-100 pt-3">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
            <p className="font-medium text-stone-800">{ft.notDiseaseCureNote}</p>
          </div>
        </section>
      </div>

      <Disclaimer />
    </div>
  );
}
