"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Phone } from "lucide-react";
import { AuthShell } from "@/components/AuthShell";
import { useLanguage } from "@/components/LanguageProvider";
import { PasswordField } from "@/components/PasswordField";

interface LoginErrors {
  phone?: "phoneInvalid";
  password?: "passwordLength";
}

// Frontend-only unified login form with a built-in "Forgot password?" flow.
export function LoginForm() {
  const { t } = useLanguage();
  const lf = t.loginForm;
  const rf = t.registerForm;

  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<LoginErrors>({});
  const [submitted, setSubmitted] = useState(false);

  function isValidNepalPhone(value: string) {
    return /^(98|97)\d{8}$/.test(value.trim());
  }

  // Switch cleanly between login and forgot-password views without losing typed phone number.
  function switchMode(nextMode: "login" | "forgot") {
    setMode(nextMode);
    setErrors({});
    setSubmitted(false);
  }

  function handleLoginSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: LoginErrors = {};

    if (!isValidNepalPhone(phone)) {
      nextErrors.phone = "phoneInvalid";
    }
    if (password.length < 8) {
      nextErrors.password = "passwordLength";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      setSubmitted(true);
    }
  }

  function handleForgotSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: LoginErrors = {};

    if (!isValidNepalPhone(phone)) {
      nextErrors.phone = "phoneInvalid";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      setSubmitted(true);
    }
  }

  return (
    <AuthShell
      heading={lf.sidebar.heading}
      body={lf.sidebar.body}
      points={lf.sidebar.points}
      maxWidthClass="max-w-4xl"
    >
      {submitted ? (
        <div className="py-4">
          <div className="flex items-center gap-3 text-forest">
            <CheckCircle2 className="h-7 w-7 shrink-0" />
            <span className="border-b-2 border-crimson pb-0.5 text-xs font-bold uppercase text-crimson">
              {mode === "forgot" ? lf.forgot.badge : lf.success.badge}
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-bold text-stone-900">
            {mode === "forgot" ? lf.forgot.successTitle : lf.success.title}
          </h1>
          <p className="mt-2 text-base leading-relaxed text-stone-700">
            {mode === "forgot" ? lf.forgot.successMessage : lf.success.message}
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="inline-flex min-h-12 items-center justify-center rounded-lg border border-forest px-5 text-base font-semibold text-forest transition-colors hover:bg-mint/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              {mode === "forgot" ? lf.forgot.backToLogin : lf.success.editAgain}
            </button>
            <Link
              href="/"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-forest px-5 text-base font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              <ArrowLeft className="h-5 w-5" />
              <span>{lf.backHome}</span>
            </Link>
          </div>
        </div>
      ) : mode === "forgot" ? (
        <div>
          <div className="border-b border-stone-200 pb-5">
            <span className="inline-block border-b-2 border-crimson pb-0.5 text-xs font-bold text-crimson">
              {lf.forgot.badge}
            </span>
            <h1 className="mt-3 text-2xl font-bold text-stone-900 sm:text-3xl">
              {lf.forgot.title}
            </h1>
            <p className="mt-2 text-base text-stone-600">{lf.forgot.subtitle}</p>
          </div>

          <form
            onSubmit={handleForgotSubmit}
            noValidate
            className="mt-6 space-y-5"
          >
            <div>
              <label
                htmlFor="resetPhone"
                className="block text-sm font-semibold text-stone-800"
              >
                {lf.phoneLabel} <span className="text-crimson">*</span>
              </label>
              <div className="relative mt-1.5">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  id="resetPhone"
                  type="tel"
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={lf.phonePlaceholder}
                  autoComplete="tel"
                  maxLength={10}
                  aria-invalid={Boolean(errors.phone)}
                  className={`min-h-12 w-full rounded-lg border bg-white py-2.5 pl-10 pr-3.5 text-base text-stone-900 placeholder:text-stone-400 focus:outline-2 focus:outline-offset-0 focus:outline-forest ${
                    errors.phone ? "border-crimson" : "border-stone-300"
                  }`}
                />
              </div>
              <p className="mt-1 text-xs text-stone-500">{lf.phoneHint}</p>
              {errors.phone && (
                <p
                  role="alert"
                  className="mt-1.5 text-sm font-medium text-crimson"
                >
                  {lf.errors[errors.phone]}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-forest px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              {lf.forgot.submitBtn}
            </button>

            <div className="border-t border-stone-200 pt-4">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-forest hover:underline"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{lf.forgot.backToLogin}</span>
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div>
          <div className="border-b border-stone-200 pb-5">
            <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
              {lf.title}
            </h1>
            <div aria-hidden="true" className="mt-3 h-1 w-14 bg-crimson" />
            <p className="mt-3 text-base text-stone-600">{lf.subtitle}</p>
          </div>

          {Object.keys(errors).length > 0 && (
            <div
              role="alert"
              className="mt-5 border-l-4 border-l-crimson bg-red-50 px-4 py-3 text-sm text-crimson"
            >
              <p className="font-bold">{lf.errors.bannerTitle}</p>
            </div>
          )}

          <form
            onSubmit={handleLoginSubmit}
            noValidate
            className="mt-6 space-y-5"
          >
            {/* Phone number */}
            <div>
              <label
                htmlFor="loginPhone"
                className="block text-sm font-semibold text-stone-800"
              >
                {lf.phoneLabel} <span className="text-crimson">*</span>
              </label>
              <div className="relative mt-1.5">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  id="loginPhone"
                  type="tel"
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={lf.phonePlaceholder}
                  autoComplete="tel"
                  maxLength={10}
                  aria-invalid={Boolean(errors.phone)}
                  className={`min-h-12 w-full rounded-lg border bg-white py-2.5 pl-10 pr-3.5 text-base text-stone-900 placeholder:text-stone-400 focus:outline-2 focus:outline-offset-0 focus:outline-forest ${
                    errors.phone ? "border-crimson" : "border-stone-300"
                  }`}
                />
              </div>
              <p className="mt-1 text-xs text-stone-500">{lf.phoneHint}</p>
              {errors.phone && (
                <p
                  role="alert"
                  className="mt-1.5 text-sm font-medium text-crimson"
                >
                  {lf.errors[errors.phone]}
                </p>
              )}
            </div>

            {/* Password with show/hide toggle and Forgot password button */}
            <PasswordField
              id="loginPassword"
              label={lf.passwordLabel}
              value={password}
              placeholder={lf.passwordPlaceholder}
              autoComplete="current-password"
              error={errors.password ? lf.errors[errors.password] : undefined}
              showLabel={rf.showPassword}
              hideLabel={rf.hidePassword}
              labelAction={
                <button
                  type="button"
                  onClick={() => switchMode("forgot")}
                  className="text-sm font-semibold text-forest underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                >
                  {lf.forgot.linkLabel}
                </button>
              }
              onChange={setPassword}
            />

            {/* Submit button */}
            <button
              type="submit"
              className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-forest px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              {lf.submitBtn}
            </button>

            {/* Honest note about shared unified login */}
            <p className="rounded-lg bg-mint-soft/70 px-4 py-3 text-xs leading-relaxed text-stone-700">
              {lf.unifiedNote}
            </p>

            {/* Footer links */}
            <div className="flex flex-col items-center justify-between gap-2 border-t border-stone-200 pt-5 text-sm text-stone-600 sm:flex-row">
              <p>
                {lf.noAccount}{" "}
                <Link
                  href="/register"
                  className="font-semibold text-forest underline underline-offset-4 hover:text-forest-dark"
                >
                  {lf.registerLink}
                </Link>
              </p>
              <Link
                href="/"
                className="inline-flex min-h-10 items-center gap-1.5 font-medium text-stone-700 hover:text-forest hover:underline"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{lf.backHome}</span>
              </Link>
            </div>
          </form>
        </div>
      )}
    </AuthShell>
  );
}
