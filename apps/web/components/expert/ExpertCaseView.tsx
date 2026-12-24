"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import { CaseStatusBadge, type ReviewCaseStatus } from "@/components/review/CaseStatusBadge";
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
  expertLabel: string | null;
  expertAdvice: string | null;
  needMorePhotos: boolean;
}

export function ExpertCaseView({ reviewCase }: { reviewCase: ExpertCaseViewData }) {
  const { lang, t } = useLanguage();
  const router = useRouter();
  const text = t.expertReview;
  const [label, setLabel] = useState("unknown");
  const [advice, setAdvice] = useState("");
  const [needMorePhotos, setNeedMorePhotos] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const location =
    [reviewCase.province, reviewCase.district]
      .filter((part): part is string => Boolean(part))
      .join(" · ") || text.locationUnavailable;

  async function runAction(path: string, method = "POST", body?: unknown) {
    if (busy) {
      return false;
    }
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const response = await fetch(path, {
        method,
        ...(body
          ? {
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(body),
            }
          : {}),
      });
      const data = (await response.json()) as { error?: unknown };
      if (!response.ok) {
        if (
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
    const succeeded = await runAction(
      `/api/expert/cases/${reviewCase.id}/take`
    );
    if (succeeded) {
      router.refresh();
    }
  }

  async function releaseCase() {
    const succeeded = await runAction(
      `/api/expert/cases/${reviewCase.id}/release`
    );
    if (succeeded) {
      setSuccess(text.caseReleased);
      router.refresh();
    }
  }

  async function submitAnswer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (advice.trim().length < 10 || advice.trim().length > 500) {
      setError(text.adviceLength);
      return;
    }
    const succeeded = await runAction(
      `/api/expert/cases/${reviewCase.id}/answer`,
      "POST",
      { label, advice, needMorePhotos }
    );
    if (succeeded) {
      setSuccess(text.answerSaved);
      router.refresh();
    }
  }

  return (
    <article className="space-y-5 rounded-2xl border border-forest/15 bg-white p-5 shadow-xs sm:p-7">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link
            href="/expert/queue"
            className="inline-flex min-h-10 items-center text-sm font-semibold text-forest underline underline-offset-4"
          >
            {text.backToQueue}
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-stone-900">
            {text.caseTitle}
          </h1>
        </div>
        <CaseStatusBadge status={reviewCase.status} />
      </header>

      <dl className="grid gap-3 rounded-xl bg-mint-soft/50 p-4 sm:grid-cols-2">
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

      <section className="grid gap-5 sm:grid-cols-2">
        <div>
          <h2 className="font-bold text-stone-900">{text.casePhoto}</h2>
          <img
            src={reviewCase.photoUrl}
            alt={text.casePhoto}
            className="mt-2 max-h-[32rem] w-full rounded-xl border border-stone-200 object-contain"
          />
        </div>
        <div className="space-y-4">
          <section>
            <h2 className="font-bold text-stone-900">{text.farmerNote}</h2>
            <p className="mt-1 whitespace-pre-wrap leading-relaxed text-stone-700">
              {reviewCase.farmerNote || text.noNote}
            </p>
          </section>
          <section>
            <h2 className="font-bold text-stone-900">{text.top3Title}</h2>
            <ul className="mt-2 space-y-3">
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
          </section>
        </div>
      </section>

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
        <button
          type="button"
          onClick={takeCase}
          disabled={busy}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-forest px-5 py-3 font-semibold text-white hover:bg-forest-dark disabled:opacity-60 sm:w-auto"
        >
          {busy ? text.takingCase : text.takeCase}
        </button>
      )}

      {reviewCase.canAnswer && (
        <div className="space-y-4 rounded-xl border border-forest/20 bg-mint-soft/40 p-4 sm:p-5">
          <h2 className="text-lg font-bold text-stone-900">{text.answerTitle}</h2>
          <form onSubmit={submitAnswer} className="space-y-4">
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
                rows={5}
                placeholder={text.advicePlaceholder}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-base text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              />
              <p className="mt-1 text-right text-xs text-stone-500">
                {advice.length}/500
              </p>
            </div>
            <label className="flex min-h-12 items-center gap-3 rounded-lg p-2 text-sm font-medium text-stone-800">
              <input
                type="checkbox"
                checked={needMorePhotos}
                onChange={(event) => setNeedMorePhotos(event.target.checked)}
                className="h-5 w-5 shrink-0 accent-forest"
              />
              <span>{text.needMorePhotos}</span>
            </label>
            <p className="rounded-lg border-l-4 border-l-amber-500 bg-amber-50 p-3 text-sm leading-relaxed text-stone-800">
              {text.fixedDisclaimer}
            </p>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-forest px-5 py-3 font-semibold text-white hover:bg-forest-dark disabled:opacity-60 sm:w-auto"
            >
              {busy ? text.submittingAnswer : text.submitAnswer}
            </button>
          </form>
          <button
            type="button"
            onClick={releaseCase}
            disabled={busy}
            className="inline-flex min-h-12 items-center justify-center rounded-lg border border-stone-300 bg-white px-5 py-3 font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-60"
          >
            {busy ? text.releasingCase : text.releaseCase}
          </button>
        </div>
      )}

      {reviewCase.status === "ANSWERED" && (
        <section className="rounded-xl border border-forest/20 bg-mint-soft/40 p-4">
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
        </section>
      )}
    </article>
  );
}
