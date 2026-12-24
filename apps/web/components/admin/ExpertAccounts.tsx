"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Check, Copy, UserPlus } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { formatDate } from "@/lib/format";
import {
  createExpertSchema,
  extractFieldErrors,
} from "@/lib/validation";

export interface ExpertAccount {
  id: string;
  name: string;
  phone: string;
  isActive: boolean;
  createdAt: string;
  lastLoginAt: string | null;
}

export function ExpertAccountsLoading() {
  const { t } = useLanguage();
  return (
    <p
      role="status"
      aria-live="polite"
      className="mx-auto max-w-5xl rounded-xl border border-stone-200 bg-white px-5 py-4 text-sm text-stone-600"
    >
      {t.admin.experts.loading}
    </p>
  );
}

type ExpertAction = "activate" | "deactivate" | "resetPassword";

export function ExpertAccounts({
  initialExperts,
  showLastLogin,
  loadError,
}: {
  initialExperts: ExpertAccount[];
  showLastLogin: boolean;
  loadError: boolean;
}) {
  const { lang, t } = useLanguage();
  const text = t.admin.experts;
  const [experts, setExperts] = useState(initialExperts);
  const [confirmation, setConfirmation] = useState<{
    id: string;
    action: ExpertAction;
  } | null>(null);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState(false);
  const [notice, setNotice] = useState<
    "accountActivated" | "accountDeactivated" | null
  >(null);
  const [temporaryPassword, setTemporaryPassword] = useState<{
    id: string;
    phone: string;
    password: string;
  } | null>(null);
  const [copied, setCopied] = useState<"phone" | "password" | null>(null);
  const [copyError, setCopyError] = useState(false);

  function promptFor(id: string, action: ExpertAction) {
    setConfirmation({ id, action });
    setError(false);
    setNotice(null);
  }

  async function runAction() {
    if (!confirmation || working) {
      return;
    }

    const { id, action } = confirmation;
    setWorking(true);
    setError(false);
    setNotice(null);
    setTemporaryPassword(null);
    try {
      const response = await fetch(`/api/admin/experts/${encodeURIComponent(id)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!response.ok) {
        setError(true);
        return;
      }

      if (action === "resetPassword") {
        const data = (await response.json()) as {
          ok?: boolean;
          temporaryPassword?: string;
        };
        const expert = experts.find((item) => item.id === id);
        if (!data.ok || !expert || typeof data.temporaryPassword !== "string") {
          setError(true);
          return;
        }
        setTemporaryPassword({
          id,
          phone: expert.phone,
          password: data.temporaryPassword,
        });
      } else {
        const isActive = action === "activate";
        setExperts((current) =>
          current.map((expert) =>
            expert.id === id ? { ...expert, isActive } : expert
          )
        );
        setNotice(isActive ? "accountActivated" : "accountDeactivated");
      }
      setConfirmation(null);
    } catch {
      setError(true);
    } finally {
      setWorking(false);
    }
  }

  async function copyValue(value: string, field: "phone" | "password") {
    setCopyError(false);
    setCopied(null);
    try {
      await navigator.clipboard.writeText(value);
      setCopied(field);
    } catch {
      setCopyError(true);
    }
  }

  function finishShowingPassword() {
    setTemporaryPassword(null);
    setCopied(null);
    setCopyError(false);
  }

  function confirmationText(action: ExpertAction): string {
    if (action === "activate") return text.confirmActivate;
    if (action === "deactivate") return text.confirmDeactivate;
    return text.confirmReset;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">
            {text.title}
          </h1>
          <p className="mt-1 text-sm text-stone-600">{text.subtitle}</p>
        </div>
        <Link
          href="/admin/experts/new"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#14532D] px-4 py-3 text-sm font-semibold text-white hover:bg-[#166534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
        >
          <UserPlus className="h-4 w-4" />
          {text.newAccount}
        </Link>
      </div>

      <div aria-live="polite" className="space-y-3">
        {loadError && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {text.loadError}
          </p>
        )}
        {error && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {text.actionError}
          </p>
        )}
        {notice && (
          <p
            role="status"
            className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
          >
            {text[notice]}
          </p>
        )}
      </div>

      {temporaryPassword && (
        <section className="rounded-xl border-2 border-emerald-700 bg-emerald-50 p-5 sm:p-6">
          <h2 className="text-lg font-bold text-emerald-950">
            {text.temporaryPassword}
          </h2>
          <CredentialValue
            label={text.username}
            value={temporaryPassword.phone}
            copied={copied === "phone"}
            copyLabel={copied === "phone" ? text.copied : text.copy}
            onCopy={() => copyValue(temporaryPassword.phone, "phone")}
          />
          <CredentialValue
            label={text.temporaryPassword}
            value={temporaryPassword.password}
            copied={copied === "password"}
            copyLabel={copied === "password" ? text.copied : text.copy}
            onCopy={() =>
              copyValue(temporaryPassword.password, "password")
            }
          />
          {copyError && (
            <p role="alert" className="mt-2 text-sm text-red-800">
              {text.copyError}
            </p>
          )}
          <p className="mt-4 text-sm leading-relaxed text-stone-700">
            {text.shareNotice}
          </p>
          <button
            type="button"
            onClick={finishShowingPassword}
            className="mt-4 inline-flex min-h-12 items-center rounded-lg bg-[#14532D] px-5 py-3 font-semibold text-white hover:bg-[#166534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
          >
            {text.done}
          </button>
        </section>
      )}

      {!loadError && experts.length === 0 ? (
        <section className="rounded-xl border border-stone-200 bg-white px-5 py-10 text-center">
          <h2 className="text-lg font-bold text-stone-900">{text.emptyTitle}</h2>
          <p className="mt-2 text-sm text-stone-600">{text.emptyText}</p>
        </section>
      ) : (
        <div className="space-y-4">
          {experts.map((expert) => {
            const currentConfirmation =
              confirmation?.id === expert.id ? confirmation.action : null;
            return (
              <article
                key={expert.id}
                className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-stone-900">
                      {expert.name}
                    </h2>
                    <p className="mt-1 text-base font-medium text-stone-700">
                      <span className="sr-only">{text.phone}: </span>
                      {expert.phone}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-sm font-semibold ${
                      expert.isActive
                        ? "bg-emerald-100 text-emerald-900"
                        : "bg-stone-100 text-stone-700"
                    }`}
                  >
                    {expert.isActive ? text.active : text.inactive}
                  </span>
                </div>
                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="font-semibold text-stone-600">
                      {text.created}
                    </dt>
                    <dd className="mt-0.5 text-stone-800">
                      {formatDate(expert.createdAt, lang)}
                    </dd>
                  </div>
                  {showLastLogin && (
                    <div>
                      <dt className="font-semibold text-stone-600">
                        {text.lastLogin}
                      </dt>
                      <dd className="mt-0.5 text-stone-800">
                        {expert.lastLoginAt
                          ? formatDate(expert.lastLoginAt, lang)
                          : text.notTracked}
                      </dd>
                    </div>
                  )}
                </dl>

                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      promptFor(
                        expert.id,
                        expert.isActive ? "deactivate" : "activate"
                      )
                    }
                    className="inline-flex min-h-11 items-center rounded-lg border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-800 hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
                  >
                    {expert.isActive ? text.deactivate : text.activate}
                  </button>
                  <button
                    type="button"
                    onClick={() => promptFor(expert.id, "resetPassword")}
                    className="inline-flex min-h-11 items-center rounded-lg border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-800 hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
                  >
                    {text.resetPassword}
                  </button>
                </div>

                {currentConfirmation && (
                  <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4">
                    <p className="text-sm font-semibold text-stone-900">
                      {confirmationText(currentConfirmation)}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={runAction}
                        disabled={working}
                        className="inline-flex min-h-11 items-center rounded-lg bg-[#14532D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#166534] disabled:opacity-60"
                      >
                        {working ? text.working : text.confirmAction}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmation(null)}
                        disabled={working}
                        className="inline-flex min-h-11 items-center rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-800 disabled:opacity-60"
                      >
                        {text.cancel}
                      </button>
                    </div>
                  </div>
                )}

              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CredentialValue({
  label,
  value,
  copied,
  copyLabel,
  onCopy,
}: {
  label: string;
  value: string;
  copied: boolean;
  copyLabel: string;
  onCopy: () => void;
}) {
  return (
    <div className="mt-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-stone-600">
          {label}
        </p>
        <p className="mt-1 break-all rounded-md border border-emerald-900/20 bg-white px-3 py-2 font-mono text-base text-stone-900">
          {value}
        </p>
      </div>
      <button
        type="button"
        onClick={onCopy}
        aria-label={`${copyLabel}: ${label}`}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-emerald-900/30 bg-white px-4 py-2 text-sm font-semibold text-emerald-950"
      >
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        {copyLabel}
      </button>
    </div>
  );
}

export function NewExpertForm() {
  const { t } = useLanguage();
  const text = t.admin.experts;
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    phone?: string;
  }>({});
  const [generalError, setGeneralError] = useState<
    "networkError" | "serverError" | null
  >(null);
  const [submitting, setSubmitting] = useState(false);
  const [credentials, setCredentials] = useState<{
    phone: string;
    password: string;
  } | null>(null);
  const [copied, setCopied] = useState<"phone" | "password" | null>(null);
  const [copyError, setCopyError] = useState(false);

  function clearCredentials() {
    setCredentials(null);
    setCopied(null);
    setCopyError(false);
  }

  async function copyValue(value: string, field: "phone" | "password") {
    setCopied(null);
    setCopyError(false);
    try {
      await navigator.clipboard.writeText(value);
      setCopied(field);
    } catch {
      setCopyError(true);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || credentials) {
      return;
    }
    setGeneralError(null);
    const parsed = createExpertSchema.safeParse({ name, phone });
    if (!parsed.success) {
      const errors = extractFieldErrors(parsed.error);
      setFieldErrors({
        name:
          errors.name === "fullNameLength"
            ? text.errors.fullNameLength
            : undefined,
        phone:
          errors.phone === "phoneInvalid"
            ? text.errors.phoneInvalid
            : undefined,
      });
      return;
    }
    setFieldErrors({});
    setSubmitting(true);
    try {
      const response = await fetch("/api/admin/experts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        temporaryPassword?: string;
        fieldErrors?: Record<string, string>;
      };
      if (response.status === 409 && data.fieldErrors?.phone === "phoneTaken") {
        setFieldErrors({ phone: text.errors.phoneTaken });
        return;
      }
      if (!response.ok) {
        setGeneralError("serverError");
        return;
      }
      if (data.ok && typeof data.temporaryPassword === "string") {
        setCredentials({ phone: parsed.data.phone, password: data.temporaryPassword });
        setName("");
        setPhone("");
        return;
      }
      setGeneralError("serverError");
    } catch {
      setGeneralError("networkError");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          href="/admin/experts"
          className="inline-flex min-h-10 items-center text-sm font-semibold text-[#14532D] underline underline-offset-4"
        >
          {text.backToExperts}
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-stone-900">
          {text.createTitle}
        </h1>
        <p className="mt-1 text-sm text-stone-600">{text.createSubtitle}</p>
      </div>

      {generalError && (
        <p role="alert" aria-live="polite" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
          {text.errors[generalError]}
        </p>
      )}

      {credentials ? (
        <section className="rounded-xl border-2 border-emerald-700 bg-emerald-50 p-5 sm:p-6">
          <h2 className="text-lg font-bold text-emerald-950">
            {text.createTitle}
          </h2>
          <CredentialValue
            label={text.username}
            value={credentials.phone}
            copied={copied === "phone"}
            copyLabel={copied === "phone" ? text.copied : text.copy}
            onCopy={() => copyValue(credentials.phone, "phone")}
          />
          <CredentialValue
            label={text.temporaryPassword}
            value={credentials.password}
            copied={copied === "password"}
            copyLabel={copied === "password" ? text.copied : text.copy}
            onCopy={() => copyValue(credentials.password, "password")}
          />
          {copyError && (
            <p role="alert" className="mt-2 text-sm text-red-800">
              {text.copyError}
            </p>
          )}
          <p className="mt-4 text-sm leading-relaxed text-stone-700">
            {text.shareNotice}
          </p>
          <button
            type="button"
            onClick={clearCredentials}
            className="mt-4 inline-flex min-h-12 items-center rounded-lg bg-[#14532D] px-5 py-3 font-semibold text-white"
          >
            {text.done}
          </button>
        </section>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 rounded-xl border border-stone-200 bg-white p-5 shadow-xs sm:p-7"
        >
          <div>
            <label
              htmlFor="expertName"
              className="block text-sm font-semibold text-stone-800"
            >
              {text.fullName}
            </label>
            <input
              id="expertName"
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
              maxLength={60}
              required
              aria-invalid={Boolean(fieldErrors.name)}
              className={`mt-1.5 min-h-12 w-full rounded-lg border px-3.5 py-2.5 text-base focus:outline-2 focus:outline-[#14532D] ${
                fieldErrors.name ? "border-red-500" : "border-stone-300"
              }`}
            />
            {fieldErrors.name && (
              <p role="alert" className="mt-1.5 text-sm text-red-700">
                {fieldErrors.name}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="expertNewPhone"
              className="block text-sm font-semibold text-stone-800"
            >
              {text.phone}
            </label>
            <input
              id="expertNewPhone"
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              autoComplete="tel"
              maxLength={10}
              required
              aria-invalid={Boolean(fieldErrors.phone)}
              className={`mt-1.5 min-h-12 w-full rounded-lg border px-3.5 py-2.5 text-base focus:outline-2 focus:outline-[#14532D] ${
                fieldErrors.phone ? "border-red-500" : "border-stone-300"
              }`}
            />
            <p className="mt-1 text-xs text-stone-500">{text.phoneHint}</p>
            {fieldErrors.phone && (
              <p role="alert" className="mt-1.5 text-sm text-red-700">
                {fieldErrors.phone}
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-[#14532D] px-5 py-3 text-base font-semibold text-white hover:bg-[#166534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] disabled:opacity-60"
          >
            {submitting ? text.creatingBtn : text.createBtn}
          </button>
        </form>
      )}
    </div>
  );
}
