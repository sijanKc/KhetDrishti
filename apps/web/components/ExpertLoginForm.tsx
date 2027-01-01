"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Phone } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { PasswordField } from "@/components/PasswordField";
import { extractFieldErrors, loginSchema } from "@/lib/validation";

type ExpertLoginError =
  | "invalidCredentials"
  | "tooManyAttempts"
  | "networkError"
  | "serverError";

export function ExpertLoginForm() {
  const router = useRouter();
  const { t } = useLanguage();
  const text = t.expertLogin;
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [phoneError, setPhoneError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const [serverError, setServerError] = useState<ExpertLoginError | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) {
      return;
    }

    setServerError(null);
    const parsed = loginSchema.safeParse({ phone, password });
    if (!parsed.success) {
      const errors = extractFieldErrors(parsed.error);
      setPhoneError(errors.phone === "phoneRequired");
      setPasswordError(errors.password === "passwordRequired");
      return;
    }

    setPhoneError(false);
    setPasswordError(false);
    setSubmitting(true);
    try {
      const response = await fetch("/api/expert/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (response.status === 429) {
        setServerError("tooManyAttempts");
        return;
      }
      if (response.status === 401) {
        setServerError("invalidCredentials");
        return;
      }
      if (!response.ok) {
        setServerError("serverError");
        return;
      }

      const data = (await response.json()) as {
        ok?: boolean;
        redirectTo?: string;
      };
      if (data.ok && typeof data.redirectTo === "string") {
        router.replace(data.redirectTo);
        router.refresh();
        return;
      }
      setServerError("serverError");
    } catch {
      setServerError("networkError");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
      {serverError && (
        <p
          role="alert"
          aria-live="polite"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          {text.errors[serverError]}
        </p>
      )}

      <div>
        <label
          htmlFor="expertPhone"
          className="block text-sm font-semibold text-stone-800"
        >
          {text.phoneLabel}
        </label>
        <div className="relative mt-1.5">
          <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            id="expertPhone"
            type="tel"
            inputMode="numeric"
            autoComplete="username"
            maxLength={10}
            required
            disabled={submitting}
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            aria-invalid={phoneError}
            aria-describedby={phoneError ? "expertPhoneError" : undefined}
            className={`min-h-12 w-full rounded-lg border bg-white py-2.5 pl-10 pr-3.5 text-base text-stone-900 focus:outline-2 focus:outline-[#14532D] ${
              phoneError ? "border-red-500" : "border-stone-300"
            }`}
          />
        </div>
        {phoneError && (
          <p id="expertPhoneError" className="mt-1 text-sm text-red-700">
            {text.errors.phoneRequired}
          </p>
        )}
      </div>

      <PasswordField
        id="expertPassword"
        label={text.passwordLabel}
        value={password}
        placeholder={text.passwordPlaceholder}
        autoComplete="current-password"
        error={passwordError ? text.errors.passwordRequired : undefined}
        showLabel={text.showPassword}
        hideLabel={text.hidePassword}
        labelAction={
          <Link
            href="/forgot-password"
            className="text-sm font-semibold text-[#14532D] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
          >
            {t.loginForm.forgot.linkLabel}
          </Link>
        }
        disabled={submitting}
        required
        onChange={setPassword}
      />

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#14532D] px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-[#166534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {submitting && <Loader2 className="h-5 w-5 animate-spin" />}
        {submitting ? text.submittingBtn : text.submitBtn}
      </button>

      <p
        role="note"
        className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-relaxed text-stone-700"
      >
        {text.notice}
      </p>

      <div className="border-t border-stone-200 pt-4 text-center">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-lg px-3 font-semibold text-[#14532D] underline underline-offset-4 hover:text-[#166534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
        >
          {text.backHome}
        </Link>
      </div>
    </form>
  );
}

export function ExpertLoginPageContent() {
  const { t } = useLanguage();
  const text = t.expertLogin;

  return (
    <main className="flex min-h-screen items-center justify-center bg-emerald-50/70 px-4 py-8 sm:px-6">
      <section className="w-full max-w-lg rounded-2xl border border-emerald-900/15 bg-white p-6 shadow-sm sm:p-9">
        <Link
          href="/"
          className="inline-flex min-h-12 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
        >
          <Image
            src="/logo.png"
            alt={t.brand.logoAlt}
            width={48}
            height={48}
            className="h-12 w-12 rounded-full object-contain"
            priority
          />
          <span className="text-xl font-bold tracking-tight text-[#14532D]">
            {t.brand.name}
          </span>
        </Link>
        <div className="mt-7 border-b border-stone-200 pb-5">
          <h1 className="text-2xl font-bold leading-snug text-stone-900 sm:text-3xl">
            {text.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-stone-600">
            {text.subtitle}
          </p>
        </div>
        <ExpertLoginForm />
      </section>
    </main>
  );
}
