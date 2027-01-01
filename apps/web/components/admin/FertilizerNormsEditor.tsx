"use client";

import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import {
  areaToHectares,
  calculateFertilizer,
} from "@/lib/fertilizer";
import type {
  FertilizerCrop,
  FertilizerNorm,
  FertilizerReference,
} from "@/lib/fertilizer-norms";

interface ReferenceInput {
  title: string;
  publisher: string;
  year: string;
  url: string;
}

interface NormInput {
  crop: FertilizerCrop;
  n: string;
  p2o5: string;
  k2o: string;
  fym: string;
  applicationNote: string;
  references: ReferenceInput[];
  reviewedBy: string;
  verifiedNote: string;
  verified: boolean;
}

function toInput(norm: FertilizerNorm): NormInput {
  return {
    crop: norm.crop,
    n: norm.n_kg_per_ha === null ? "" : String(norm.n_kg_per_ha),
    p2o5: norm.p2o5_kg_per_ha === null ? "" : String(norm.p2o5_kg_per_ha),
    k2o: norm.k2o_kg_per_ha === null ? "" : String(norm.k2o_kg_per_ha),
    fym: norm.fym_t_per_ha === null ? "" : String(norm.fym_t_per_ha),
    applicationNote: norm.applicationNote ?? "",
    references: norm.references.map((reference) => ({
      title: reference.title,
      publisher: reference.publisher,
      year: reference.year === undefined ? "" : String(reference.year),
      url: reference.url ?? "",
    })),
    reviewedBy: norm.reviewedBy ?? "",
    verifiedNote: norm.verifiedNote ?? "",
    verified: norm.verified,
  };
}

function parseNumber(value: string): number | null {
  if (value.trim() === "") {
    return null;
  }
  const number = Number(value);
  return Number.isFinite(number) ? number : Number.NaN;
}

function isDoseValid(value: string, max: number): boolean {
  const parsed = parseNumber(value);
  return parsed !== null && Number.isFinite(parsed) && parsed > 0 && parsed <= max;
}

function isReferenceValid(reference: ReferenceInput): boolean {
  if (!reference.title.trim() || !reference.publisher.trim()) {
    return false;
  }
  if (reference.year.trim() !== "") {
    const year = Number(reference.year);
    if (!Number.isInteger(year) || year <= 0 || year > 9999) {
      return false;
    }
  }
  if (reference.url.trim() !== "") {
    try {
      const protocol = new URL(reference.url).protocol;
      if (protocol !== "http:" && protocol !== "https:") {
        return false;
      }
    } catch {
      return false;
    }
  }
  return true;
}

function canVerify(row: NormInput): boolean {
  return (
    isDoseValid(row.n, 1000) &&
    isDoseValid(row.p2o5, 1000) &&
    isDoseValid(row.k2o, 1000) &&
    row.references.length > 0 && row.references.every(isReferenceValid)
  );
}

function hasNormData(row: NormInput): boolean {
  return Boolean(
    row.n.trim() ||
      row.p2o5.trim() ||
      row.k2o.trim() ||
      row.fym.trim() ||
      row.applicationNote.trim() ||
      row.references.length ||
      row.reviewedBy.trim() ||
      row.verifiedNote.trim()
  );
}

export function FertilizerNormsLoading() {
  const { t } = useLanguage();
  return (
    <p
      role="status"
      aria-live="polite"
      className="mx-auto max-w-7xl rounded-xl border border-stone-200 bg-white px-5 py-4 text-sm text-stone-600"
    >
      {t.admin.norms.loading}
    </p>
  );
}

export function FertilizerNormsEditor({
  initialNorms,
  loadError,
}: {
  initialNorms: FertilizerNorm[];
  loadError: boolean;
}) {
  const { t } = useLanguage();
  const text = t.admin.norms;
  const [rows, setRows] = useState(initialNorms.map(toInput));
  const [savingCrop, setSavingCrop] = useState<FertilizerCrop | null>(null);
  const [errorCrop, setErrorCrop] = useState<FertilizerCrop | null>(null);
  const [savedCrop, setSavedCrop] = useState<FertilizerCrop | null>(null);
  const [resetCrop, setResetCrop] = useState<FertilizerCrop | null>(null);

  function updateRow(
    crop: FertilizerCrop,
    update: (row: NormInput) => NormInput,
    numberChanged = false
  ) {
    const currentRow = rows.find((row) => row.crop === crop);
    const nextRow = currentRow ? update(currentRow) : null;
    const resetVerification =
      currentRow?.verified &&
      nextRow !== null &&
      (numberChanged || !canVerify(nextRow));
    if (resetVerification) {
      setResetCrop(crop);
    } else if (nextRow?.verified) {
      setResetCrop(null);
    }
    setRows((current) =>
      current.map((row) => {
        if (row.crop !== crop) {
          return row;
        }
        const next = update(row);
        if (resetVerification) {
          return { ...next, verified: false };
        }
        return next;
      })
    );
    setErrorCrop(null);
    setSavedCrop(null);
  }

  function updateReference(
    crop: FertilizerCrop,
    index: number,
    field: keyof ReferenceInput,
    value: string
  ) {
    updateRow(crop, (row) => ({
      ...row,
      references: row.references.map((reference, referenceIndex) =>
        referenceIndex === index
          ? { ...reference, [field]: value }
          : reference
      ),
    }));
  }

  function buildRequestBody(row: NormInput) {
    return {
      nKgPerHa: parseNumber(row.n),
      p2o5KgPerHa: parseNumber(row.p2o5),
      k2oKgPerHa: parseNumber(row.k2o),
      fymTPerHa: parseNumber(row.fym),
      applicationNote: row.applicationNote,
      references: row.references.map((reference) => {
        const parsedReference: FertilizerReference = {
          title: reference.title,
          publisher: reference.publisher,
        };
        if (reference.year.trim()) {
          parsedReference.year = Number(reference.year);
        }
        if (reference.url.trim()) {
          parsedReference.url = reference.url;
        }
        return parsedReference;
      }),
      reviewedBy: row.reviewedBy,
      verifiedNote: row.verifiedNote,
      verified: row.verified,
    };
  }

  async function saveRow(row: NormInput) {
    if (savingCrop) {
      return;
    }
    if (
      [row.n, row.p2o5, row.k2o].some(
        (value) => value.trim() !== "" && !isDoseValid(value, 1000)
      ) ||
      (row.fym.trim() !== "" && !isDoseValid(row.fym, 100))
    ) {
      setErrorCrop(row.crop);
      setSavedCrop(null);
      return;
    }

    setSavingCrop(row.crop);
    setErrorCrop(null);
    setSavedCrop(null);
    try {
      const response = await fetch(
        `/api/admin/norms/${encodeURIComponent(row.crop)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(buildRequestBody(row)),
        }
      );
      const data = (await response.json().catch(() => null)) as
        | { norm?: FertilizerNorm }
        | null;
      const savedNorm = data?.norm;
      if (!response.ok || !savedNorm) {
        setErrorCrop(row.crop);
        return;
      }
      setRows((current) =>
        current.map((item) =>
          item.crop === row.crop ? toInput(savedNorm) : item
        )
      );
      setSavedCrop(row.crop);
    } catch {
      setErrorCrop(row.crop);
    } finally {
      setSavingCrop(null);
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
          {text.title}
        </h1>
        <p className="text-sm leading-relaxed text-stone-600">
          {text.subtitle}
        </p>
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-950">
          {text.unitReminder}
        </p>
      </header>

      {loadError && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {text.loadError}
        </p>
      )}

      <div className="space-y-5">
        {rows.map((row) => {
          const cropName = t.scan.crops[row.crop].name;
          const verifyAllowed = canVerify(row);
          const ready = row.verified && verifyAllowed;
          const status = ready
            ? text.status.verified
            : hasNormData(row)
              ? text.status.draft
              : text.status.empty;
          const statusClass = ready
            ? "border-forest/30 bg-mint text-forest"
            : hasNormData(row)
              ? "border-amber-300 bg-amber-50 text-amber-900"
              : "border-stone-300 bg-stone-100 text-stone-700";
          const previewValid =
            isDoseValid(row.n, 1000) &&
            isDoseValid(row.p2o5, 1000) &&
            isDoseValid(row.k2o, 1000) &&
            (row.fym.trim() === "" || isDoseValid(row.fym, 100));
          const preview = previewValid
            ? calculateFertilizer({
                n: Number(row.n),
                p2o5: Number(row.p2o5),
                k2o: Number(row.k2o),
                areaHa: areaToHectares(1, "ropani"),
              })
            : null;

          return (
            <article
              key={row.crop}
              className="space-y-5 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-stone-900">{cropName}</h2>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-bold ${statusClass}`}
                  >
                    {status}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      ready
                        ? "bg-mint text-forest"
                        : "bg-stone-100 text-stone-700"
                    }`}
                  >
                    {text.readyLabel}: {ready ? text.yes : text.no}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {(
                  [
                    ["n", text.nLabel, 1000],
                    ["p2o5", text.p2o5Label, 1000],
                    ["k2o", text.k2oLabel, 1000],
                    ["fym", text.fymLabel, 100],
                  ] as const
                ).map(([field, label, max]) => {
                  const id = `${row.crop}-${field}`;
                  return (
                    <label
                      key={field}
                      htmlFor={id}
                      className="block space-y-1.5 text-sm font-semibold text-stone-800"
                    >
                      <span>{label}</span>
                      <input
                        id={id}
                        type="number"
                        inputMode="decimal"
                        step="any"
                        min="0"
                        max={max}
                        value={row[field]}
                        onChange={(event) =>
                          updateRow(
                            row.crop,
                            (current) => ({
                              ...current,
                              [field]: event.target.value,
                            }),
                            parseNumber(row[field]) !==
                              parseNumber(event.target.value)
                          )
                        }
                        className="min-h-12 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-base font-normal text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                      />
                    </label>
                  );
                })}
              </div>

              <label
                htmlFor={`${row.crop}-applicationNote`}
                className="block space-y-1.5 text-sm font-semibold text-stone-800"
              >
                <span>{text.applicationNote}</span>
                <textarea
                  id={`${row.crop}-applicationNote`}
                  rows={3}
                  maxLength={500}
                  value={row.applicationNote}
                  onChange={(event) =>
                    updateRow(row.crop, (current) => ({
                      ...current,
                      applicationNote: event.target.value,
                    }))
                  }
                  className="min-h-20 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-normal leading-relaxed text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                />
              </label>

              <section aria-labelledby={`${row.crop}-references-heading`}>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <h3
                    id={`${row.crop}-references-heading`}
                    className="text-base font-bold text-stone-900"
                  >
                    {text.references}
                  </h3>
                  <button
                    type="button"
                    disabled={row.references.length >= 5 || savingCrop !== null}
                    onClick={() =>
                      updateRow(row.crop, (current) => ({
                        ...current,
                        references: [
                          ...current.references,
                          { title: "", publisher: "", year: "", url: "" },
                        ],
                      }))
                    }
                    className="inline-flex min-h-11 items-center justify-center rounded-lg border border-forest/30 bg-white px-4 py-2 text-sm font-semibold text-forest hover:bg-mint-soft disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {text.addReference}
                  </button>
                </div>

                <div className="space-y-3">
                  {row.references.map((reference, index) => (
                    <fieldset
                      key={`${row.crop}-reference-${index}`}
                      className="grid grid-cols-1 gap-3 rounded-lg border border-stone-200 p-3 sm:grid-cols-2"
                    >
                      <legend className="sr-only">
                        {text.references} {index + 1}
                      </legend>
                      {(
                        [
                          ["title", text.referenceTitle],
                          ["publisher", text.referencePublisher],
                          ["year", text.referenceYear],
                          ["url", text.referenceUrl],
                        ] as const
                      ).map(([field, label]) => {
                        const id = `${row.crop}-reference-${index}-${field}`;
                        return (
                          <label
                            key={field}
                            htmlFor={id}
                            className="block space-y-1 text-xs font-semibold text-stone-700"
                          >
                            <span>{label}</span>
                            <input
                              id={id}
                              type={field === "year" ? "number" : "text"}
                              min={field === "year" ? 1 : undefined}
                              max={field === "year" ? 9999 : undefined}
                              value={reference[field]}
                              onChange={(event) =>
                                updateReference(
                                  row.crop,
                                  index,
                                  field,
                                  event.target.value
                                )
                              }
                              className="min-h-11 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-normal text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                            />
                          </label>
                        );
                      })}
                      <button
                        type="button"
                        disabled={savingCrop !== null}
                        onClick={() =>
                          updateRow(row.crop, (current) => ({
                            ...current,
                            references: current.references.filter(
                              (_item, itemIndex) => itemIndex !== index
                            ),
                          }))
                        }
                        aria-label={`${text.removeReference} ${index + 1}`}
                        className="min-h-11 justify-self-start rounded-md px-2 text-sm font-semibold text-crimson underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson sm:col-span-2"
                      >
                        {text.removeReference}
                      </button>
                    </fieldset>
                  ))}
                </div>
              </section>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label
                  htmlFor={`${row.crop}-reviewedBy`}
                  className="block space-y-1.5 text-sm font-semibold text-stone-800"
                >
                  <span>{text.reviewedBy}</span>
                  <input
                    id={`${row.crop}-reviewedBy`}
                    maxLength={80}
                    value={row.reviewedBy}
                    onChange={(event) =>
                      updateRow(row.crop, (current) => ({
                        ...current,
                        reviewedBy: event.target.value,
                      }))
                    }
                    className="min-h-12 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-base font-normal text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                  />
                </label>
                <label
                  htmlFor={`${row.crop}-verifiedNote`}
                  className="block space-y-1.5 text-sm font-semibold text-stone-800"
                >
                  <span>{text.verifiedNote}</span>
                  <input
                    id={`${row.crop}-verifiedNote`}
                    maxLength={200}
                    value={row.verifiedNote}
                    onChange={(event) =>
                      updateRow(row.crop, (current) => ({
                        ...current,
                        verifiedNote: event.target.value,
                      }))
                    }
                    className="min-h-12 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-base font-normal text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                  />
                </label>
              </div>

              <div className="space-y-2 border-t border-stone-200 pt-4">
                <label className="flex min-h-12 items-center gap-3 text-sm font-semibold text-stone-900">
                  <input
                    type="checkbox"
                    checked={row.verified}
                    disabled={!row.verified && !verifyAllowed}
                    onChange={(event) =>
                      updateRow(row.crop, (current) => ({
                        ...current,
                        verified: event.target.checked,
                      }))
                    }
                    className="h-5 w-5 accent-forest"
                  />
                  <span>{text.verifiedCheckbox}</span>
                </label>
                {!verifyAllowed && !row.verified && (
                  <p className="text-sm text-stone-600">
                    {text.verificationRequirements}
                  </p>
                )}
              </div>

              {preview && (
                <section
                  aria-labelledby={`${row.crop}-preview-heading`}
                  className="rounded-xl border border-sky-200 bg-sky-50 p-4"
                >
                  <h3
                    id={`${row.crop}-preview-heading`}
                    className="font-bold text-sky-950"
                  >
                    {text.previewTitle}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-sky-900">
                    {text.previewWarning}
                  </p>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-sm text-sky-950">
                    <p>{text.urea}: {preview.urea_kg.toFixed(2)} kg</p>
                    <p>{text.dap}: {preview.dap_kg.toFixed(2)} kg</p>
                    <p>{text.mop}: {preview.mop_kg.toFixed(2)} kg</p>
                  </div>
                </section>
              )}

              <div aria-live="polite" className="space-y-2">
                {resetCrop === row.crop && (
                  <p role="status" className="text-sm font-medium text-amber-800">
                    {text.verificationReset}
                  </p>
                )}
                {errorCrop === row.crop && (
                  <p role="alert" className="text-sm font-medium text-crimson">
                    {text.saveError}
                  </p>
                )}
                {savedCrop === row.crop && (
                  <p role="status" className="text-sm font-medium text-forest">
                    {text.saved}
                  </p>
                )}
              </div>

              <button
                type="button"
                disabled={savingCrop !== null}
                onClick={() => void saveRow(row)}
                className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-[#14532D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#166534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] disabled:cursor-wait disabled:opacity-60 sm:w-auto"
              >
                {savingCrop === row.crop ? text.saving : text.save}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
