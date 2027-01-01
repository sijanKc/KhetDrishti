"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import { CaseStatusBadge, type ReviewCaseStatus } from "@/components/review/CaseStatusBadge";
import { ExpertLockCountdown } from "@/components/expert/ExpertLockCountdown";
import { getDiseaseName, DISEASE_NAMES } from "@/lib/disease-names";
import { getCropLabel } from "@/lib/review-data";
import type { PredictionItem } from "@/lib/scan-rules";

/* eslint-disable @next/next/no-img-element -- signed storage URLs use a runtime host. */

export interface ExpertCaseViewData {
  id: string;
  crop: string;
  province: string | null;
  district: string | null;
  farmerFirstName: string;
  farmerNote: string | null;
  modelTopCode: string;
  modelConfidence: number;
  modelTop3: PredictionItem[];
  photoUrl: string;
  status: ReviewCaseStatus;
  canTake: boolean;
  canAnswer: boolean;
  lockExpiresAt: string | null;
  expertLabel: string | null;
  expertAdvice: string | null;
  needMorePhotos: boolean;
}

export function ExpertCaseView({ reviewCase }: { reviewCase: ExpertCaseViewData }) {
  const { lang, t } = useLanguage();
  const router = useRouter();
  const text = t.expertReview;
  const [label, setLabel] = useState(reviewCase.expertLabel ?? "unknown");
  const [advice, setAdvice] = useState("");
  const [needMorePhotos, setNeedMorePhotos] = useState(false);
  const [photoNotUsable, setPhotoNotUsable] = useState(false);
  const [photoReason, setPhotoReason] = useState("");
  const [photoZoomed, setPhotoZoomed] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!photoZoomed) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setPhotoZoomed(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [photoZoomed]);

  const location =
    [reviewCase.province, reviewCase.district]
      .filter((part): part is string => Boolean(part))
      .join(" · ") || text.locationUnavailable;
  const takeCaseErrorMessages: Record<string, string> = {
    AUTH_REQUIRED: text.takeCaseErrors.authRequired,
    EXPERT_ONLY: text.takeCaseErrors.expertOnly,
    INVALID_REQUEST: text.takeCaseErrors.invalidRequest,
    INVALID_CASE_ID: text.takeCaseErrors.invalidCaseId,
    CASE_NOT_FOUND: text.takeCaseErrors.caseNotFound,
    CASE_NOT_AVAILABLE: text.takeCaseErrors.caseNotAvailable,
    CASE_UPDATE_FAILED: text.takeCaseErrors.updateFailed,
  };

  async function runAction(path: string, body?: unknown) {
    if (busy) return false;
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const response = await fetch(path, {
        method: "POST",
        ...(body
          ? {
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(body),
            }
          : {}),
      });
      const data = (await response.json()) as {
        code?: unknown;
        error?: unknown;
      };
      if (!response.ok) {
        const takeCaseError =
          typeof data.code === "string"
            ? takeCaseErrorMessages[data.code]
            : undefined;
        if (takeCaseError) {
          setError(takeCaseError);
        } else if (
          data.error === "anotherExpertAlreadyTookThisCase" ||
          data.error === "caseNotTakenByYou"
        ) {
          setError(
            data.error === "anotherExpertAlreadyTookThisCase"
              ? text.anotherExpertAlreadyTookThisCase
              : text.caseNotTakenByYou
          );
        } else {
          setError(text.actionError);
        }
        return false;
      }
      return true;
    } catch {
      setError(text.actionError);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function takeCase() {
    if (await runAction(`/api/expert/cases/${reviewCase.id}/take`)) {
      router.refresh();
    }
  }

  async function releaseCase() {
    if (await runAction(`/api/expert/cases/${reviewCase.id}/release`)) {
      setSuccess(text.caseReleased);
      router.refresh();
    }
  }

  function prepareAnswer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (advice.trim().length < 10 || advice.trim().length > 500) {
      setError(text.adviceLength);
      return;
    }
    setError(null);
    setConfirming(true);
  }

  async function confirmAnswer() {
    const photoRequested = needMorePhotos || photoNotUsable;
    const succeeded = await runAction(
      `/api/expert/cases/${reviewCase.id}/answer`,
      {
        label,
        advice,
        needMorePhotos: photoRequested,
        needMorePhotosReason: photoRequested ? photoReason : "",
      }
    );
    if (succeeded) {
      setConfirming(false);
      setSuccess(text.answerSaved);
      router.refresh();
    }
  }

  return (
    <article className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-forest/15 bg-white p-5 shadow-xs sm:p-7">
        <div>
          <Link
            href="/expert/queue"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-forest underline underline-offset-4"
          >
            {text.backToQueue}
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-stone-900">
            {text.caseTitle}
          </h1>
        </div>
        <CaseStatusBadge status={reviewCase.status} />
      </header>

      <dl className="grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <dt className="text-sm font-semibold text-stone-600">{text.crop}</dt>
          <dd className="mt-1 font-bold text-stone-900">
            {getCropLabel(reviewCase.crop, t.scan.crops)}
          </dd>
        </div>
        <div>
          <dt className="text-sm font-semibold text-stone-600">{text.location}</dt>
          <dd className="mt-1 text-stone-900">{location}</dd>
        </div>
        <div>
          <dt className="text-sm font-semibold text-stone-600">
            {text.farmerFirstName}
          </dt>
          <dd className="mt-1 text-stone-900">{reviewCase.farmerFirstName}</dd>
        </div>
        <div>
          <dt className="text-sm font-semibold text-stone-600">
            {text.modelTop1}
          </dt>
          <dd className="mt-1 font-semibold text-stone-900">
            {getDiseaseName(reviewCase.modelTopCode, lang)} —{" "}
            {Math.round(reviewCase.modelConfidence * 100)}%
          </dd>
        </div>
      </dl>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(20rem,1fr)]">
        <section className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-5">
          <h2 className="font-bold text-stone-900">{text.casePhoto}</h2>
          <button
            type="button"
            onClick={() => setPhotoZoomed(true)}
            aria-label={text.photoZoom}
            className="mt-2 block min-h-48 w-full cursor-zoom-in rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            <img
              src={reviewCase.photoUrl}
              alt={text.casePhoto}
              className="max-h-[38rem] w-full rounded-xl border border-stone-200 object-contain"
            />
          </button>
          <section className="mt-5">
            <h2 className="font-bold text-stone-900">{text.farmerNote}</h2>
            <p className="mt-1 whitespace-pre-wrap leading-relaxed text-stone-700">
              {reviewCase.farmerNote || text.noNote}
            </p>
          </section>
        </section>

        <div className="space-y-5">
          <section className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-5">
            <h2 className="font-bold text-stone-900">{text.top3Title}</h2>
            {reviewCase.modelTop3.length === 0 ? (
              <p className="mt-2 text-sm text-stone-600">{text.modelTop1}</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {reviewCase.modelTop3.map((item, index) => {
                  const percent = Math.round(item.confidence * 100);
                  return (
                    <li
                      key={`${item.code}-${index}`}
                      className="rounded-lg border border-stone-200 p-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-sm font-medium text-stone-800">
                          {getDiseaseName(item.code, lang)}
                        </span>
                        <span className="shrink-0 text-sm font-bold text-forest">
                          {percent}%
                        </span>
                      </div>
                      <div
                        role="img"
                        aria-label={`${text.estimateLabel}: ${percent}%`}
                        className="mt-2 h-2.5 overflow-hidden rounded-full bg-mint"
                      >
                        <div
                          className="h-full rounded-full bg-forest"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <p className="mt-1 text-xs text-stone-500">
                        {text.estimateLabel}: {percent}%
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <aside className="rounded-2xl border border-forest/20 bg-mint-soft/40 p-4 sm:p-5">
            <h2 className="font-bold text-stone-900">{text.referenceTitle}</h2>
            <p className="mt-2 font-semibold text-stone-800">
              {label === "unknown"
                ? text.unknownLabel
                : getDiseaseName(label, lang)}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-stone-700">
              {text.comingSoon}
            </p>
          </aside>
        </div>
      </div>

      {error && (
        <p role="alert" aria-live="polite" className="rounded-lg bg-red-50 p-3 text-sm font-medium text-crimson">
          {error}
        </p>
      )}
      {success && (
        <p role="status" aria-live="polite" className="rounded-lg bg-mint-soft p-3 text-sm font-medium text-forest">
          {success}
        </p>
      )}

      {reviewCase.canTake && (
        <section className="rounded-2xl border border-stone-200 bg-white p-4">
          <button
            type="button"
            onClick={takeCase}
            disabled={busy}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-forest px-5 py-3 font-semibold text-white hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:opacity-60 sm:w-auto"
          >
            {busy ? text.takingCase : text.takeCase}
          </button>
        </section>
      )}

      {reviewCase.canAnswer && (
        <section className="space-y-4 rounded-2xl border border-forest/20 bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-stone-900">{text.answerTitle}</h2>
            <p className="text-sm font-semibold text-stone-700">
              {text.lockExpires}:{" "}
              <ExpertLockCountdown until={reviewCase.lockExpiresAt} />
            </p>
          </div>
          <form onSubmit={prepareAnswer} className="space-y-4">
            <div>
              <label
                htmlFor="expert-label"
                className="mb-1.5 block text-sm font-semibold text-stone-800"
              >
                {text.label}
              </label>
              <select
                id="expert-label"
                value={label}
                onChange={(event) => setLabel(event.target.value)}
                className="min-h-12 w-full rounded-lg border border-stone-300 bg-white px-3 text-base text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              >
                <option value="unknown">{text.unknownLabel}</option>
                {Object.entries(DISEASE_NAMES).map(([code, name]) => (
                  <option key={code} value={code}>
                    {name[lang]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="expert-advice"
                className="mb-1.5 block text-sm font-semibold text-stone-800"
              >
                {text.advice}
              </label>
              <textarea
                id="expert-advice"
                value={advice}
                onChange={(event) => setAdvice(event.target.value)}
                maxLength={500}
                minLength={10}
                required
                rows={6}
                placeholder={text.advicePlaceholder}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-base text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              />
              <p className="mt-1 text-right text-xs text-stone-500">
                {advice.length}/500 {text.characterCount}
              </p>
            </div>
            <fieldset className="space-y-2">
              <legend className="text-sm font-semibold text-stone-800">
                {text.needMorePhotos}
              </legend>
              <label className="flex min-h-12 items-center gap-3 rounded-lg p-2 text-sm font-medium text-stone-800">
                <input
                  type="checkbox"
                  checked={needMorePhotos}
                  onChange={(event) => setNeedMorePhotos(event.target.checked)}
                  className="h-5 w-5 shrink-0 accent-forest"
                />
                <span>{text.needMorePhotos}</span>
              </label>
              <label className="flex min-h-12 items-center gap-3 rounded-lg p-2 text-sm font-medium text-stone-800">
                <input
                  type="checkbox"
                  checked={photoNotUsable}
                  onChange={(event) => setPhotoNotUsable(event.target.checked)}
                  className="h-5 w-5 shrink-0 accent-forest"
                />
                <span>{text.photoNotUsable}</span>
              </label>
            </fieldset>
            {(needMorePhotos || photoNotUsable) && (
              <div>
                <label
                  htmlFor="photo-reason"
                  className="mb-1.5 block text-sm font-semibold text-stone-800"
                >
                  {text.clearerPhotoReason}
                </label>
                <textarea
                  id="photo-reason"
                  value={photoReason}
                  onChange={(event) => setPhotoReason(event.target.value)}
                  maxLength={140}
                  rows={2}
                  placeholder={text.clearerPhotoReasonPlaceholder}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-base text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                />
                <p className="mt-1 text-right text-xs text-stone-500">
                  {photoReason.length}/140 {text.characterCount}
                </p>
              </div>
            )}
            <button
              type="submit"
              disabled={busy}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-forest px-5 py-3 font-semibold text-white hover:bg-forest-dark disabled:opacity-60 sm:w-auto"
            >
              {text.submitAnswer}
            </button>
          </form>
          {confirming && (
            <section
              aria-labelledby="answer-confirmation-title"
              className="rounded-xl border border-amber-300 bg-amber-50 p-4"
            >
              <h3 id="answer-confirmation-title" className="font-bold text-stone-900">
                {text.confirmAnswerTitle}
              </h3>
              <p className="mt-1 text-sm text-stone-700">{text.confirmAnswerText}</p>
              <p className="mt-3 text-sm font-semibold text-stone-800">
                {text.label}:{" "}
                {label === "unknown"
                  ? text.unknownLabel
                  : getDiseaseName(label, lang)}
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm text-stone-700">
                {advice}
              </p>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={confirmAnswer}
                  disabled={busy}
                  className="inline-flex min-h-12 flex-1 items-center justify-center rounded-lg bg-forest px-4 py-3 font-semibold text-white disabled:opacity-60"
                >
                  {busy ? text.submittingAnswer : text.confirmAnswer}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  disabled={busy}
                  className="inline-flex min-h-12 flex-1 items-center justify-center rounded-lg border border-stone-300 bg-white px-4 py-3 font-semibold text-stone-800"
                >
                  {text.editAnswer}
                </button>
              </div>
            </section>
          )}
          <button
            type="button"
            onClick={releaseCase}
            disabled={busy}
            className="inline-flex min-h-12 items-center justify-center rounded-lg border border-stone-300 bg-white px-5 py-3 font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-60"
          >
            {busy ? text.releasingCase : text.releaseCase}
          </button>
        </section>
      )}

      {reviewCase.status === "ANSWERED" && (
        <section className="rounded-2xl border border-forest/20 bg-white p-4 sm:p-5">
          <h2 className="font-bold text-stone-900">{text.expertLabel}</h2>
          <p className="mt-1 font-semibold text-forest">
            {reviewCase.expertLabel === "unknown"
              ? text.unknownLabel
              : reviewCase.expertLabel
                ? getDiseaseName(reviewCase.expertLabel, lang)
                : text.unknownLabel}
          </p>
          <h3 className="mt-3 font-bold text-stone-900">{text.advice}</h3>
          <p className="mt-1 whitespace-pre-wrap text-stone-700">
            {reviewCase.expertAdvice}
          </p>
          {reviewCase.needMorePhotos && (
            <p className="mt-3 text-sm font-semibold text-stone-700">
              {text.needMorePhotos}
            </p>
          )}
        </section>
      )}

      {photoZoomed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={text.photoZoom}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3 sm:p-8"
          onClick={() => setPhotoZoomed(false)}
        >
          <button
            type="button"
            onClick={() => setPhotoZoomed(false)}
            className="absolute right-3 top-3 z-10 inline-flex min-h-12 items-center justify-center rounded-lg bg-white px-4 font-semibold text-stone-900"
          >
            {text.closePhoto}
          </button>
          <img
            src={reviewCase.photoUrl}
            alt={text.casePhoto}
            onClick={(event) => event.stopPropagation()}
            className="max-h-full max-w-full object-contain"
          />
        </div>
      )}
    </article>
  );
}
