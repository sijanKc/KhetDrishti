"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Calculator, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { formatDate, toDateInputValue } from "@/lib/format";
import {
  convertLandArea,
  formatAreaValue,
  getEquivalentUnit,
  LAND_UNITS,
  type LandUnit,
} from "@/lib/land";
import {
  createPlotSchema,
  extractFieldErrors,
  MAX_PLOTS_PER_USER,
  SCAN_CROPS,
} from "@/lib/validation";

export interface PlotItem {
  id: string;
  name: string;
  crop: string;
  area: number;
  unit: string;
  plantedOn: string | null;
  createdAt: string;
}

type PlotErrorKey =
  | "plotNameLength"
  | "plotCropRequired"
  | "plotAreaInvalid"
  | "plotUnitRequired"
  | "plotDateInvalid"
  | "plotLimitReached"
  | "serverError"
  | "networkError";

const KNOWN_PLOT_ERRORS = new Set<string>([
  "plotNameLength",
  "plotCropRequired",
  "plotAreaInvalid",
  "plotUnitRequired",
  "plotDateInvalid",
  "plotLimitReached",
]);

function isLandUnit(value: string): value is LandUnit {
  return (LAND_UNITS as readonly string[]).includes(value);
}

export function FarmManager({ initialPlots }: { initialPlots: PlotItem[] }) {
  const { lang, t } = useLanguage();
  const ft = t.dashboard.farm;

  const [plots, setPlots] = useState<PlotItem[]>(initialPlots);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [crop, setCrop] = useState<(typeof SCAN_CROPS)[number]>("potato");
  const [area, setArea] = useState("");
  const [unit, setUnit] = useState<LandUnit>("ropani");
  const [plantedOn, setPlantedOn] = useState("");

  const [fieldErrors, setFieldErrors] = useState<Record<string, PlotErrorKey>>(
    {}
  );
  const [statusError, setStatusError] = useState<PlotErrorKey | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const atLimit = plots.length >= MAX_PLOTS_PER_USER;

  function resetForm() {
    setFormOpen(false);
    setEditingId(null);
    setName("");
    setCrop("potato");
    setArea("");
    setUnit("ropani");
    setPlantedOn("");
    setFieldErrors({});
  }

  function openNewForm() {
    setStatusMsg(null);
    setStatusError(null);
    setEditingId(null);
    setName("");
    setCrop("potato");
    setArea("");
    setUnit("ropani");
    setPlantedOn("");
    setFieldErrors({});
    setFormOpen(true);
  }

  function openEditForm(plot: PlotItem) {
    setStatusMsg(null);
    setStatusError(null);
    setEditingId(plot.id);
    setName(plot.name);
    setCrop(
      plot.crop === "potato" || plot.crop === "tomato" || plot.crop === "maize"
        ? plot.crop
        : "potato"
    );
    setArea(String(plot.area));
    setUnit(isLandUnit(plot.unit) ? plot.unit : "ropani");
    setPlantedOn(toDateInputValue(plot.plantedOn));
    setFieldErrors({});
    setFormOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) {
      return;
    }

    setStatusMsg(null);
    setStatusError(null);

    const parsedArea = area.trim() === "" ? Number.NaN : Number(area);
    const payload = {
      name,
      crop,
      area: parsedArea,
      unit,
      plantedOn: plantedOn.trim() === "" ? null : plantedOn.trim(),
    };

    const parsed = createPlotSchema.safeParse(payload);
    if (!parsed.success) {
      const rawErrors = extractFieldErrors(parsed.error);
      const nextErrors: Record<string, PlotErrorKey> = {};
      for (const [key, val] of Object.entries(rawErrors)) {
        if (KNOWN_PLOT_ERRORS.has(val)) {
          nextErrors[key] = val as PlotErrorKey;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const url = editingId
        ? `/api/plots/${encodeURIComponent(editingId)}`
        : "/api/plots";
      const response = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const data = (await response.json().catch(() => null)) as {
        plot?: PlotItem;
        code?: string;
        fieldErrors?: Record<string, string>;
      } | null;

      if (!response.ok) {
        if (data?.code === "plotLimitReached") {
          setStatusError("plotLimitReached");
        } else if (data?.fieldErrors) {
          const nextErrors: Record<string, PlotErrorKey> = {};
          for (const [key, val] of Object.entries(data.fieldErrors)) {
            if (KNOWN_PLOT_ERRORS.has(val)) {
              nextErrors[key] = val as PlotErrorKey;
            }
          }
          setFieldErrors(nextErrors);
        } else {
          setStatusError("serverError");
        }
        return;
      }

      if (data?.plot) {
        const saved = data.plot;
        if (editingId) {
          setPlots((prev) =>
            prev.map((item) => (item.id === saved.id ? saved : item))
          );
        } else {
          setPlots((prev) => [saved, ...prev]);
        }
        setStatusMsg(ft.savedMsg);
        resetForm();
      }
    } catch {
      setStatusError("networkError");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    if (deletingId) {
      return;
    }
    setStatusMsg(null);
    setStatusError(null);
    setDeletingId(id);

    try {
      const response = await fetch(`/api/plots/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        setStatusError("serverError");
        return;
      }

      setPlots((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
      if (editingId === id) {
        resetForm();
      }
      setStatusMsg(ft.deletedMsg);
    } catch {
      setStatusError("networkError");
    } finally {
      setDeletingId(null);
    }
  }

  const todayIso = toDateInputValue(new Date());

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            {ft.title}
          </h1>
          <div aria-hidden="true" className="mt-2.5 h-1 w-14 bg-crimson" />
          <p className="mt-3 text-base text-stone-600">{ft.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={openNewForm}
          disabled={atLimit}
          className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-forest px-5 text-sm font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600"
        >
          <Plus className="h-5 w-5 shrink-0" />
          <span>{ft.addPlotBtn}</span>
        </button>
      </div>

      {/* Status and error feedback */}
      <div aria-live="polite" className="space-y-2">
        {statusMsg && (
          <p
            role="status"
            className="rounded-lg border border-forest/30 bg-mint-soft px-4 py-3 text-sm font-semibold text-forest"
          >
            {statusMsg}
          </p>
        )}
        {statusError && (
          <p
            role="alert"
            className="rounded-lg border-l-4 border-l-crimson bg-red-50 px-4 py-3 text-sm font-semibold text-crimson"
          >
            {ft.errors[statusError]}
          </p>
        )}
        {atLimit && !formOpen && (
          <p className="text-xs font-medium text-stone-600">{ft.limitReached}</p>
        )}
      </div>

      {/* Add / Edit Plot form */}
      {formOpen && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 rounded-2xl border border-forest/25 bg-white p-5 shadow-xs sm:p-6"
        >
          <h2 className="text-lg font-bold text-stone-900">
            {editingId ? ft.editPlotTitle : ft.newPlotTitle}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="plotName"
                className="block text-sm font-semibold text-stone-800"
              >
                {ft.nameLabel} <span className="text-crimson">*</span>
              </label>
              <input
                id="plotName"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={ft.namePlaceholder}
                maxLength={40}
                disabled={submitting}
                aria-invalid={Boolean(fieldErrors.name)}
                className={`mt-1.5 min-h-12 w-full rounded-lg border bg-white px-3.5 text-base text-stone-900 placeholder:text-stone-400 focus:outline-2 focus:outline-offset-0 focus:outline-forest disabled:opacity-60 ${
                  fieldErrors.name ? "border-crimson" : "border-stone-300"
                }`}
              />
              {fieldErrors.name && (
                <p
                  role="alert"
                  className="mt-1 text-sm font-medium text-crimson"
                >
                  {ft.errors[fieldErrors.name]}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="plotCrop"
                className="block text-sm font-semibold text-stone-800"
              >
                {ft.cropLabel} <span className="text-crimson">*</span>
              </label>
              <select
                id="plotCrop"
                value={crop}
                onChange={(e) =>
                  setCrop(e.target.value as (typeof SCAN_CROPS)[number])
                }
                disabled={submitting}
                className="mt-1.5 min-h-12 w-full rounded-lg border border-stone-300 bg-white px-3.5 text-base text-stone-900 focus:outline-2 focus:outline-offset-0 focus:outline-forest disabled:opacity-60"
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
                  className="mt-1 text-sm font-medium text-crimson"
                >
                  {ft.errors[fieldErrors.crop]}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="plotArea"
                className="block text-sm font-semibold text-stone-800"
              >
                {ft.areaLabel} <span className="text-crimson">*</span>
              </label>
              <input
                id="plotArea"
                type="number"
                inputMode="decimal"
                step="any"
                min="0.01"
                max="10000"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder={ft.areaPlaceholder}
                disabled={submitting}
                aria-invalid={Boolean(fieldErrors.area)}
                className={`mt-1.5 min-h-12 w-full rounded-lg border bg-white px-3.5 text-base text-stone-900 placeholder:text-stone-400 focus:outline-2 focus:outline-offset-0 focus:outline-forest disabled:opacity-60 ${
                  fieldErrors.area ? "border-crimson" : "border-stone-300"
                }`}
              />
              {fieldErrors.area && (
                <p
                  role="alert"
                  className="mt-1 text-sm font-medium text-crimson"
                >
                  {ft.errors[fieldErrors.area]}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="plotUnit"
                className="block text-sm font-semibold text-stone-800"
              >
                {ft.unitLabel} <span className="text-crimson">*</span>
              </label>
              <select
                id="plotUnit"
                value={unit}
                onChange={(e) => setUnit(e.target.value as LandUnit)}
                disabled={submitting}
                className="mt-1.5 min-h-12 w-full rounded-lg border border-stone-300 bg-white px-3.5 text-base text-stone-900 focus:outline-2 focus:outline-offset-0 focus:outline-forest disabled:opacity-60"
              >
                {LAND_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {ft.units[u]}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="plotDate"
                className="block text-sm font-semibold text-stone-800"
              >
                {ft.plantedOnLabel}{" "}
                <span className="font-normal text-stone-500">
                  {ft.optionalTag}
                </span>
              </label>
              <input
                id="plotDate"
                type="date"
                max={todayIso}
                value={plantedOn}
                onChange={(e) => setPlantedOn(e.target.value)}
                disabled={submitting}
                aria-invalid={Boolean(fieldErrors.plantedOn)}
                className={`mt-1.5 min-h-12 w-full rounded-lg border bg-white px-3.5 text-base text-stone-900 focus:outline-2 focus:outline-offset-0 focus:outline-forest disabled:opacity-60 sm:max-w-xs ${
                  fieldErrors.plantedOn ? "border-crimson" : "border-stone-300"
                }`}
              />
              {fieldErrors.plantedOn && (
                <p
                  role="alert"
                  className="mt-1 text-sm font-medium text-crimson"
                >
                  {ft.errors[fieldErrors.plantedOn]}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-forest px-6 text-sm font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:opacity-70"
            >
              {submitting && (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
              )}
              <span>{submitting ? ft.savingBtn : ft.saveBtn}</span>
            </button>
            <button
              type="button"
              onClick={resetForm}
              disabled={submitting}
              className="inline-flex min-h-12 items-center justify-center rounded-lg border border-stone-300 bg-white px-5 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:opacity-60"
            >
              {ft.cancelBtn}
            </button>
          </div>
        </form>
      )}

      {/* Plot list */}
      {plots.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center">
          <p className="text-lg font-bold text-stone-900">{ft.emptyTitle}</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-stone-600 sm:text-base">
            {ft.emptyDesc}
          </p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {plots.map((plot) => {
            const safeUnit: LandUnit = isLandUnit(plot.unit)
              ? plot.unit
              : "ropani";
            const eqUnit = getEquivalentUnit(safeUnit);
            const eqValue = convertLandArea(plot.area, safeUnit, eqUnit);
            const cropLabel =
              plot.crop === "potato" ||
              plot.crop === "tomato" ||
              plot.crop === "maize"
                ? t.scan.crops[plot.crop].name
                : plot.crop;

            return (
              <li
                key={plot.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-forest/15 bg-white p-5 shadow-xs"
              >
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-forest">
                    {cropLabel}
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-stone-900">
                    {plot.name}
                  </h3>
                  <p className="mt-2 text-base font-semibold text-stone-800">
                    {formatAreaValue(plot.area)} {ft.units[safeUnit]}{" "}
                    <span className="text-sm font-normal text-stone-500">
                      (= {formatAreaValue(eqValue)} {ft.units[eqUnit]})
                    </span>
                  </p>
                  {plot.plantedOn && (
                    <p className="mt-1 text-xs text-stone-500">
                      {ft.plantedOnDisplay}: {formatDate(plot.plantedOn, lang)}
                    </p>
                  )}
                </div>

                {confirmDeleteId === plot.id ? (
                  <div className="rounded-lg border border-crimson/30 bg-red-50/70 p-3">
                    <p className="text-xs font-bold text-stone-900">
                      {ft.confirmDeleteText}
                    </p>
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleDelete(plot.id)}
                        disabled={deletingId === plot.id}
                        className="inline-flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-lg bg-crimson px-3 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-70"
                      >
                        {deletingId === plot.id && (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        )}
                        <span>{ft.confirmDeleteBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        disabled={deletingId === plot.id}
                        className="inline-flex min-h-12 flex-1 items-center justify-center rounded-lg border border-stone-300 bg-white px-3 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                      >
                        {ft.cancelBtn}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Link
                      href={`/dashboard/fertilizer?plotId=${encodeURIComponent(plot.id)}`}
                      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-forest/25 bg-mint-soft/70 px-3 text-sm font-semibold text-forest transition-colors hover:border-forest hover:bg-mint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                    >
                      <Calculator className="h-4 w-4 shrink-0" />
                      <span>{ft.calculateForPlotBtn}</span>
                      <ArrowRight className="h-4 w-4 shrink-0" />
                    </Link>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEditForm(plot)}
                        className="inline-flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-lg border border-forest/30 bg-white px-3 text-sm font-semibold text-forest hover:bg-mint/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                      >
                        <Pencil className="h-4 w-4 shrink-0" />
                        <span>{ft.editBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(plot.id)}
                        className="inline-flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-lg border border-crimson/30 bg-white px-3 text-sm font-semibold text-crimson hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
                      >
                        <Trash2 className="h-4 w-4 shrink-0" />
                        <span>{ft.deleteBtn}</span>
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {/* Link to the fertilizer calculator for saved plots */}
      <Link
        href={
          plots.length > 0
            ? `/dashboard/fertilizer?plotId=${encodeURIComponent(plots[0].id)}`
            : "/dashboard/fertilizer"
        }
        className="group flex flex-col gap-3 rounded-2xl border border-forest/20 bg-white p-5 shadow-xs transition-colors hover:border-forest hover:bg-mint-soft/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-3">
          <Calculator className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
          <div>
            <p className="text-sm font-bold text-stone-900">
              {ft.fertilizerNoteTitle}
            </p>
            <p className="mt-1 text-sm text-stone-600">{ft.fertilizerNoteText}</p>
          </div>
        </div>
        <span className="inline-flex min-h-12 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-mint px-4 text-sm font-semibold text-forest">
          <span>{ft.fertilizerLinkBtn}</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </Link>
    </div>
  );
}
