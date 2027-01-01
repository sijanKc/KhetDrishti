"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2, Phone, User } from "lucide-react";
import { AuthShell } from "@/components/AuthShell";
import { useLanguage } from "@/components/LanguageProvider";
import { extractFieldErrors, forgotPasswordSchema } from "@/lib/validation";

interface FormErrors {
  name?: "fullNameLength";
  phone?: "phoneInvalid";
}

type ServerErrorKey = "tooManyRequests" | "networkError" | "serverError";

export function ForgotPasswordForm() {
  const { t } = useLanguage();
  const lf = t.loginForm;
  const fp = t.forgotPassword;

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState<ServerErrorKey | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) {
      return;
    }

    setServerError(null);
    const parsed = forgotPasswordSchema.safeParse({ name, phone });
    if (!parsed.success) {
      const fieldErrors = extractFieldErrors(parsed.error);
      setErrors({
        name:
          fieldErrors.name === "fullNameLength" ? "fullNameLength" : undefined,
        phone:
          fieldErrors.phone === "phoneInvalid" ? "phoneInvalid" : undefined,
      });
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const response = await fetch("/api/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      if (response.status === 429) {
        setServerError("tooManyRequests");
        return;
      }

      if (!response.ok) {
        setServerError("serverError");
        return;
      }

      setSubmitted(true);
    } catch {
      setServerError("networkError");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      heading={lf.sidebar.heading}
      body={lf.sidebar.body}
      points={lf.sidebar.points}
      maxWidthClass="max-w-4xl"
    >
      <div>
        <div className="border-b border-stone-200 pb-5">
          <span className="inline-block border-b-2 border-crimson pb-0.5 text-xs font-bold text-crimson">
            {fp.badge}
          </span>
          <h1 className="mt-3 text-2xl font-bold text-stone-900 sm:text-3xl">
            {fp.title}
          </h1>
          <p className="mt-2 text-base leading-relaxed text-stone-600">
            {fp.subtitle}
          </p>
        </div>

        {/* Always keep admin-contact guidance visible */}
        <div
          role="note"
          className="mt-5 rounded-xl border border-forest/20 bg-mint-soft/70 p-4 text-sm leading-relaxed text-stone-800"
        >
          <p className="font-bold text-forest">{fp.guidanceTitle}</p>
          <p className="mt-1">{fp.guidanceBody}</p>
        </div>

        <div aria-live="polite">
          {submitted ? (
            <div className="mt-6 space-y-5">
              <div
                role="status"
                className="flex items-start gap-3 rounded-xl border border-forest/30 bg-mint-soft p-4 text-sm leading-relaxed text-stone-900"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
                <div>
                  <p className="font-bold text-forest">{fp.successTitle}</p>
                  <p className="mt-1">{fp.successMessage}</p>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/login"
                  className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-forest px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                >
                  <ArrowLeft className="h-5 w-5" />
                  <span>{fp.backToLogin}</span>
                </Link>
                <Link
                  href="/expert/login"
                  className="inline-flex min-h-12 flex-1 items-center justify-center rounded-lg border border-forest bg-white px-5 py-3 text-base font-semibold text-forest transition-colors hover:bg-mint/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                >
                  {fp.expertLoginLink}
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              {(serverError || Object.values(errors).some(Boolean)) && (
                <div
                  role="alert"
                  className="border-l-4 border-l-crimson bg-red-50 px-4 py-3 text-sm text-crimson"
                >
                  <p className="font-bold">
                    {serverError
                      ? fp.errors[serverError]
                      : fp.errors.bannerTitle}
                  </p>
                </div>
              )}

              <div>
                <label
                  htmlFor="forgotName"
                  className="block text-sm font-semibold text-stone-800"
                >
                  {fp.nameLabel} <span className="text-crimson">*</span>
                </label>
                <div className="relative mt-1.5">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    id="forgotName"
                    type="text"
                    autoComplete="name"
                    maxLength={60}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder={fp.namePlaceholder}
                    disabled={submitting}
                    aria-invalid={Boolean(errors.name)}
                    className={`min-h-12 w-full rounded-lg border bg-white py-2.5 pl-10 pr-3.5 text-base text-stone-900 placeholder:text-stone-400 focus:outline-2 focus:outline-offset-0 focus:outline-forest disabled:opacity-60 ${
                      errors.name ? "border-crimson" : "border-stone-300"
                    }`}
                  />
                </div>
                {errors.name && (
                  <p
                    role="alert"
                    className="mt-1.5 text-sm font-medium text-crimson"
                  >
                    {fp.errors[errors.name]}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="forgotPhone"
                  className="block text-sm font-semibold text-stone-800"
                >
                  {fp.phoneLabel} <span className="text-crimson">*</span>
                </label>
                <div className="relative mt-1.5">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    id="forgotPhone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder={fp.phonePlaceholder}
                    disabled={submitting}
                    aria-invalid={Boolean(errors.phone)}
                    className={`min-h-12 w-full rounded-lg border bg-white py-2.5 pl-10 pr-3.5 text-base text-stone-900 placeholder:text-stone-400 focus:outline-2 focus:outline-offset-0 focus:outline-forest disabled:opacity-60 ${
                      errors.phone ? "border-crimson" : "border-stone-300"
                    }`}
                  />
                </div>
                <p className="mt-1 text-xs text-stone-500">{fp.phoneHint}</p>
                {errors.phone && (
                  <p
                    role="alert"
                    className="mt-1.5 text-sm font-medium text-crimson"
                  >
                    {fp.errors[errors.phone]}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-forest px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-70"
              >
                {submitting && (
                  <Loader2 className="h-5 w-5 shrink-0 animate-spin" />
                )}
                <span>{submitting ? fp.submittingBtn : fp.submitBtn}</span>
              </button>

              <div className="flex flex-col items-center justify-between gap-2 border-t border-stone-200 pt-5 text-sm text-stone-600 sm:flex-row">
                <Link
                  href="/login"
                  className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-forest underline-offset-4 hover:underline"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>{fp.backToLogin}</span>
                </Link>
                <Link
                  href="/expert/login"
                  className="inline-flex min-h-11 items-center font-medium text-stone-700 hover:text-forest hover:underline"
                >
                  {fp.expertLoginLink}
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </AuthShell>
  );
}
