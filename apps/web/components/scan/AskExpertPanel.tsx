"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { UserCheck } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import {
  canAskExpert,
  type PredictResponse,
  type ScanCrop,
} from "@/lib/scan-rules";
import type { UserRole } from "@/lib/roles";
import type { TranslationContent } from "@/lib/i18n";

interface AskExpertPanelProps {
  crop: ScanCrop;
  result: PredictResponse;
  photo: File | null;
  role: UserRole | null | undefined;
  uncertain: boolean;
  defaultNote?: string;
  defaultOpen?: boolean;
  buttonLabel?: string;
  hideSuggestion?: boolean;
  secondaryAction?: ReactNode;
}

function getErrorMessage(
  error: unknown,
  text: Pick<
    TranslationContent["scan"]["result"],
    | "invalidCasePhoto"
    | "caseOpenLimit"
    | "caseDailyLimit"
    | "caseNotUncertain"
    | "photoStorageUnavailable"
    | "caseRequestFailed"
  >
): string {
  if (typeof error !== "string") {
    return text.caseRequestFailed;
  }
  switch (error) {
    case "invalidPhoto":
      return text.invalidCasePhoto;
    case "caseOpenLimit":
      return text.caseOpenLimit;
    case "caseDailyLimit":
      return text.caseDailyLimit;
    case "caseNotUncertain":
      return text.caseNotUncertain;
    case "photoStorageUnavailable":
      return text.photoStorageUnavailable;
    default:
      return text.caseRequestFailed;
  }
}

export function AskExpertPanel({
  crop,
  result,
  photo,
  role,
  uncertain,
  defaultNote = "",
  defaultOpen = false,
  buttonLabel,
  hideSuggestion = false,
  secondaryAction,
}: AskExpertPanelProps) {
  const { t } = useLanguage();
  const text = t.scan.result;
  const isEligible = uncertain || canAskExpert(result);
  const [open, setOpen] = useState(defaultOpen);
  const [note, setNote] = useState(defaultNote);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [caseId, setCaseId] = useState<string | null>(null);

  async function submitCase(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!consent) {
      setError(text.caseConsentRequired);
      return;
    }
    if (!photo || !isEligible || busy) {
      return;
    }

    setBusy(true);
    setError(null);
    const formData = new FormData();
    formData.append("file", photo, photo.name);
    formData.append("crop", crop);
    formData.append("cropMatch", String(result.crop_match));
    formData.append("top3", JSON.stringify(result.top3.slice(0, 3)));
    formData.append("note", note);
    formData.append("consent", "true");
    formData.append("gateStatus", result.status);
    formData.append("cropMismatch", result.crop_mismatch ? "true" : "false");

    try {
      const response = await fetch("/api/cases", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json()) as { id?: unknown; error?: unknown };
      if (response.status === 201 && typeof data.id === "string") {
        setCaseId(data.id);
        return;
      }
      setError(getErrorMessage(data.error, text));
    } catch {
      setError(text.caseRequestFailed);
    } finally {
      setBusy(false);
    }
  }

  if (role === null) {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-forest/20 bg-mint-soft/70 p-4">
        <Link
          href="/login"
          className="inline-flex min-h-12 items-center gap-2 rounded-lg px-2 font-semibold text-forest underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
        >
          <UserCheck className="h-5 w-5 shrink-0" />
          {text.loginToAskExpert}
        </Link>
        {secondaryAction}
      </div>
    );
  }

  if (role && role !== "FARMER") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3">
        <p className="text-sm text-stone-700">{text.farmerOnly}</p>
        {secondaryAction}
      </div>
    );
  }

  return (
    <section className="space-y-3 rounded-xl border border-forest/20 bg-mint-soft/50 p-4">
      {!hideSuggestion && uncertain && (
        <p className="text-sm leading-relaxed text-stone-700">
          {text.uncertainSuggestion}
        </p>
      )}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
        {role === undefined ? (
          <button
            type="button"
            disabled
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-stone-200 px-5 text-base font-semibold text-stone-600 sm:w-auto"
          >
            <UserCheck className="h-5 w-5 shrink-0" />
            {text.checkingAccount}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setOpen((current) => !current);
              setError(null);
            }}
            disabled={!isEligible || !photo || Boolean(caseId)}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-forest px-5 text-base font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600 sm:w-auto"
          >
            <UserCheck className="h-5 w-5 shrink-0" />
            {buttonLabel ?? text.askExpertBtn}
          </button>
        )}
        {secondaryAction}
      </div>

      {caseId ? (
        <div
          aria-live="polite"
          className="rounded-lg border border-forest/25 bg-white p-4 text-sm text-forest"
        >
          <p className="font-semibold">{text.caseSent}</p>
          <Link
            href={`/dashboard/expert-replies/${caseId}`}
            className="mt-2 inline-flex min-h-10 items-center font-semibold underline underline-offset-4"
          >
            {text.viewCase}
          </Link>
        </div>
      ) : (
        open && (
          <form
            onSubmit={submitCase}
            className="space-y-4 rounded-lg border border-forest/15 bg-white p-4"
          >
            <h3 className="text-base font-bold text-stone-900">
              {text.requestCaseTitle}
            </h3>
            <p className="rounded-lg bg-mint-soft px-3 py-3 text-sm leading-relaxed text-stone-700">
              {text.consentText}
            </p>

            <div>
              <label
                htmlFor="expert-case-note"
                className="mb-1.5 block text-sm font-semibold text-stone-800"
              >
                {text.noteLabel}
              </label>
              <textarea
                id="expert-case-note"
                value={note}
                maxLength={500}
                onChange={(event) => setNote(event.target.value)}
                placeholder={text.notePlaceholder}
                rows={3}
                className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-base text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              />
              <p className="mt-1 text-right text-xs text-stone-500">
                {note.length}/500
              </p>
            </div>

            <label className="flex min-h-12 items-start gap-3 rounded-lg p-2 text-sm leading-relaxed text-stone-800">
              <input
                type="checkbox"
                checked={consent}
                required
                onChange={(event) => setConsent(event.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-forest"
              />
              <span>{text.consentLabel}</span>
            </label>

            {error && (
              <p role="alert" aria-live="polite" className="text-sm font-medium text-crimson">
                {error}
              </p>
            )}

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="submit"
                disabled={busy}
                className="inline-flex min-h-12 flex-1 items-center justify-center rounded-lg bg-forest px-4 py-3 text-sm font-semibold text-white hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600"
              >
                {busy ? text.submittingCase : text.submitCase}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setOpen(false);
                  setError(null);
                }}
                className="inline-flex min-h-12 items-center justify-center rounded-lg border border-stone-300 px-4 py-3 text-sm font-semibold text-stone-700 hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:opacity-60"
              >
                {text.cancelCase}
              </button>
            </div>
          </form>
        )
      )}
    </section>
  );
}
