"use client";

import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import {
  canVerifyDiseaseInfo,
  deriveDiseaseInfoLevel,
} from "@/lib/disease-info-level";
import type {
  DiseaseKnowledgeFields,
  DiseaseReference,
} from "@/lib/disease-knowledge-source";

export interface KnowledgeBaseRow {
  code: string;
  fields: DiseaseKnowledgeFields;
  reviewedBy: string;
  references: DiseaseReference[];
  verified: boolean;
  verifiedAt: string | null;
}

const fieldKeys = [
  "nameEn",
  "nameNe",
  "symptomsEn",
  "symptomsNe",
  "causeEn",
  "causeNe",
  "treatmentEn",
  "treatmentNe",
  "preventionEn",
  "preventionNe",
] as const satisfies readonly (keyof DiseaseKnowledgeFields)[];

export function KnowledgeBaseLoading() {
  const { t } = useLanguage();
  return (
    <p
      role="status"
      aria-live="polite"
      className="mx-auto max-w-7xl rounded-xl border border-stone-200 bg-white px-5 py-4 text-sm text-stone-600"
    >
      {t.admin.knowledge.loading}
    </p>
  );
}

function getCodeId(code: string): string {
  return code.replace(/[^a-zA-Z0-9_-]/g, "-");
}

export function KnowledgeBaseEditor({
  initialRows,
  loadError,
}: {
  initialRows: KnowledgeBaseRow[];
  loadError: boolean;
}) {
  const { lang, t } = useLanguage();
  const text = t.admin.knowledge;
  const [rows, setRows] = useState(initialRows);
  const [savingCode, setSavingCode] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [savedCode, setSavedCode] = useState<string | null>(null);

  function updateRow(
    code: string,
    update: (row: KnowledgeBaseRow) => KnowledgeBaseRow
  ) {
    setRows((current) =>
      current.map((row) => {
        if (row.code !== code) {
          return row;
        }
        const next = update(row);
        if (row.verified && next.verified === row.verified) {
          return { ...next, verified: false, verifiedAt: null };
        }
        return next;
      })
    );
    setErrors((current) => ({ ...current, [code]: false }));
    setSavedCode(null);
  }

  function changeField(
    code: string,
    field: keyof DiseaseKnowledgeFields,
    value: string
  ) {
    updateRow(code, (row) => ({
      ...row,
      fields: { ...row.fields, [field]: value },
    }));
  }

  function changeReference(
    code: string,
    index: number,
    field: "title" | "publisher" | "year" | "url",
    value: string
  ) {
    updateRow(code, (row) => ({
      ...row,
      references: row.references.map((reference, referenceIndex) => {
        if (referenceIndex !== index) {
          return reference;
        }
        if (field === "year") {
          return {
            ...reference,
            year: value === "" ? undefined : Number(value),
          };
        }
        return { ...reference, [field]: value };
      }),
    }));
  }

  function addReference(code: string) {
    updateRow(code, (row) => ({
      ...row,
      references: [
        ...row.references,
        { title: "", publisher: "" },
      ],
    }));
  }

  function removeReference(code: string, index: number) {
    updateRow(code, (row) => ({
      ...row,
      references: row.references.filter(
        (_reference, referenceIndex) => referenceIndex !== index
      ),
    }));
  }

  async function saveRow(row: KnowledgeBaseRow) {
    if (savingCode) {
      return;
    }
    setSavingCode(row.code);
    setErrors((current) => ({ ...current, [row.code]: false }));
    setSavedCode(null);

    try {
      const response = await fetch(
        `/api/admin/knowledge-base/${encodeURIComponent(row.code)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fields: row.fields,
            reviewedBy: row.reviewedBy,
            references: row.references,
            verified: row.verified,
          }),
        }
      );
      if (!response.ok) {
        setErrors((current) => ({ ...current, [row.code]: true }));
        return;
      }
      const data = (await response.json()) as {
        entry?: KnowledgeBaseRow;
      };
      const savedEntry = data.entry;
      if (!savedEntry) {
        setErrors((current) => ({ ...current, [row.code]: true }));
        return;
      }
      setRows((current) =>
        current.map((item) => (item.code === row.code ? savedEntry : item))
      );
      setSavedCode(row.code);
    } catch {
      setErrors((current) => ({ ...current, [row.code]: true }));
    } finally {
      setSavingCode(null);
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
          {text.title}
        </h1>
        <p className="mt-1 text-sm leading-relaxed text-stone-600">
          {text.subtitle}
        </p>
      </header>

      <div aria-live="polite" className="space-y-2">
        {loadError && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {text.loadError}
          </p>
        )}
      </div>

      <div className="space-y-3">
        {rows.map((row) => {
          const rowText = lang === "ne" ? row.fields.nameNe : row.fields.nameEn;
          const displayName =
            rowText ||
            (lang === "ne" ? row.fields.nameEn : row.fields.nameNe) ||
            row.code;
          const level = deriveDiseaseInfoLevel(row);
          const canVerify = canVerifyDiseaseInfo(row.fields, row.references);
          const codeId = getCodeId(row.code);
          const badgeText =
            level === "VERIFIED"
              ? text.levelVerified
              : level === "SOURCED"
                ? text.levelSourced
                : text.levelEmpty;
          const badgeClass =
            level === "VERIFIED"
              ? "border-forest/30 bg-mint text-forest"
              : level === "SOURCED"
                ? "border-amber-300 bg-amber-50 text-amber-900"
                : "border-stone-300 bg-stone-100 text-stone-700";

          return (
            <details
              key={row.code}
              className="rounded-xl border border-stone-200 bg-white shadow-xs"
            >
              <summary className="flex min-h-14 cursor-pointer list-none flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest [&::-webkit-details-marker]:hidden">
                <span className="min-w-0 flex-1">
                  <span className="block break-words font-semibold text-stone-900">
                    {displayName}
                  </span>
                  <span className="mt-0.5 block break-all text-xs text-stone-500">
                    {row.code}
                  </span>
                </span>
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-bold ${badgeClass}`}
                >
                  {badgeText}
                </span>
              </summary>

              <div className="space-y-5 border-t border-stone-200 p-4 sm:p-6">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {fieldKeys.map((field) => {
                    const fieldId = `${codeId}-${field}`;
                    return (
                      <label
                        key={field}
                        htmlFor={fieldId}
                        className="block space-y-1.5 text-sm font-semibold text-stone-800"
                      >
                        <span>{text[field]}</span>
                        <textarea
                          id={fieldId}
                          value={row.fields[field]}
                          onChange={(event) =>
                            changeField(row.code, field, event.target.value)
                          }
                          rows={field.startsWith("treatment") ? 4 : 3}
                          className="min-h-20 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-normal leading-relaxed text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                        />
                      </label>
                    );
                  })}
                </div>

                <label
                  htmlFor={`${codeId}-reviewedBy`}
                  className="block space-y-1.5 text-sm font-semibold text-stone-800"
                >
                  <span>{text.reviewedBy}</span>
                  <input
                    id={`${codeId}-reviewedBy`}
                    value={row.reviewedBy}
                    onChange={(event) =>
                      updateRow(row.code, (current) => ({
                        ...current,
                        reviewedBy: event.target.value,
                      }))
                    }
                    className="min-h-11 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-normal text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                  />
                </label>

                <section aria-labelledby={`${codeId}-references-heading`}>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                    <h2
                      id={`${codeId}-references-heading`}
                      className="text-base font-bold text-stone-900"
                    >
                      {text.references}
                    </h2>
                    <button
                      type="button"
                      disabled={row.references.length >= 5}
                      onClick={() => addReference(row.code)}
                      className="inline-flex min-h-10 items-center justify-center rounded-lg border border-forest/30 bg-white px-3 py-2 text-sm font-semibold text-forest hover:bg-mint-soft disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {text.addReference}
                    </button>
                  </div>

                  <div className="space-y-3">
                    {row.references.map((reference, index) => (
                      <fieldset
                        key={`${row.code}-reference-${index}`}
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
                          const inputId = `${codeId}-reference-${index}-${field}`;
                          return (
                            <label
                              key={field}
                              htmlFor={inputId}
                              className="block space-y-1 text-xs font-semibold text-stone-700"
                            >
                              <span>{label}</span>
                              <input
                                id={inputId}
                                type={field === "year" ? "number" : "text"}
                                min={field === "year" ? 1 : undefined}
                                max={field === "year" ? 9999 : undefined}
                                value={reference[field] ?? ""}
                                onChange={(event) =>
                                  changeReference(
                                    row.code,
                                    index,
                                    field,
                                    event.target.value
                                  )
                                }
                                className="min-h-10 w-full rounded-md border border-stone-300 bg-white px-2.5 py-2 text-sm font-normal text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                              />
                            </label>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => removeReference(row.code, index)}
                          aria-label={`${text.removeReference} ${index + 1}`}
                          className="min-h-10 justify-self-start rounded-md px-2 text-sm font-semibold text-crimson underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson sm:col-span-2"
                        >
                          {text.removeReference}
                        </button>
                      </fieldset>
                    ))}
                  </div>
                </section>

                <div className="space-y-2 border-t border-stone-200 pt-4">
                  <label className="flex min-h-11 items-center gap-3 text-sm font-semibold text-stone-900">
                    <input
                      type="checkbox"
                      checked={row.verified}
                      disabled={!row.verified && !canVerify}
                      onChange={(event) =>
                        updateRow(row.code, (current) => ({
                          ...current,
                          verified: event.target.checked,
                          verifiedAt: event.target.checked
                            ? current.verifiedAt
                            : null,
                        }))
                      }
                      className="h-5 w-5 accent-forest"
                    />
                    <span>{text.verifiedCheckbox}</span>
                  </label>
                  {!canVerify && !row.verified && (
                    <p className="text-sm text-stone-600">
                      {text.verificationRequirements}
                    </p>
                  )}
                </div>

                <div aria-live="polite" className="space-y-2">
                  {errors[row.code] && (
                    <p role="alert" className="text-sm font-medium text-crimson">
                      {text.saveError}
                    </p>
                  )}
                  {savedCode === row.code && (
                    <p role="status" className="text-sm font-medium text-forest">
                      {text.saved}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  disabled={savingCode !== null}
                  onClick={() => void saveRow(row)}
                  className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-[#14532D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#166534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] disabled:cursor-wait disabled:opacity-60 sm:w-auto"
                >
                  {savingCode === row.code ? text.saving : text.save}
                </button>
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}
