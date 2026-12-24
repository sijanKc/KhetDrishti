"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Loader2, Phone } from "lucide-react";
import { AuthShell } from "@/components/AuthShell";
import { useLanguage } from "@/components/LanguageProvider";
import { PasswordField } from "@/components/PasswordField";
import { extractFieldErrors, loginSchema } from "@/lib/validation";

interface LoginErrors {
  phone?: "phoneRequired";
  password?: "passwordRequired";
}

type ServerErrorKey =
  | "invalidCredentials"
  | "tooManyAttempts"
  | "networkError"
  | "serverError";

// Unified login form backed by POST /api/login with an honest admin-reset notice.
export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLanguage();
  const lf = t.loginForm;
  const rf = t.registerForm;

  const justRegistered = searchParams.get("registered") === "1";

  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<LoginErrors>({});
  const [serverError, setServerError] = useState<ServerErrorKey | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Switch cleanly between login and forgot-password info views.
  function switchMode(nextMode: "login" | "forgot") {
    setMode(nextMode);
    setErrors({});
    setServerError(null);
  }

  async function handleLoginSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) {
      return;
    }

    setServerError(null);

    const parsed = loginSchema.safeParse({ phone, password });
    if (!parsed.success) {
      const fieldErrors = extractFieldErrors(parsed.error);
      setErrors({
        phone:
          fieldErrors.phone === "phoneRequired" ? "phoneRequired" : undefined,
        password:
          fieldErrors.password === "passwordRequired"
            ? "passwordRequired"
            : undefined,
      });
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const response = await fetch("/api/login", {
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
    <AuthShell
      heading={lf.sidebar.heading}
      body={lf.sidebar.body}
      points={lf.sidebar.points}
      maxWidthClass="max-w-4xl"
    >
      <p className="mb-5 text-center text-sm text-stone-600">
        <Link
          href="/expert/login"
          className="font-semibold text-forest underline underline-offset-4 hover:text-forest-dark"
        >
          {lf.expertLoginLink}
        </Link>
      </p>
      {mode === "forgot" ? (
        <div>
          <div className="border-b border-stone-200 pb-5">
            <span className="inline-block border-b-2 border-crimson pb-0.5 text-xs font-bold text-crimson">
              {lf.forgot.badge}
            </span>
            <h1 className="mt-3 text-2xl font-bold text-stone-900 sm:text-3xl">
              {lf.forgot.title}
            </h1>
            <p className="mt-2 text-base leading-relaxed text-stone-600">
              {lf.forgot.subtitle}
            </p>
          </div>

          <div className="mt-6 rounded-xl border border-forest/20 bg-mint-soft/70 p-4 text-sm leading-relaxed text-stone-800">
            <p className="font-bold text-forest">{lf.forgot.successTitle}</p>
            <p className="mt-1">{lf.forgot.successMessage}</p>
          </div>

          <div className="mt-6">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-forest px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              <ArrowLeft className="h-5 w-5" />
              <span>{lf.forgot.backToLogin}</span>
            </button>
          </div>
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

          {justRegistered && (
            <div
              role="status"
              className="mt-5 flex items-center gap-2.5 rounded-lg border border-forest/30 bg-mint-soft px-4 py-3 text-sm font-semibold text-forest"
            >
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>{lf.registeredNotice}</span>
            </div>
          )}

          {(serverError || Object.values(errors).some(Boolean)) && (
            <div
              role="alert"
              className="mt-5 border-l-4 border-l-crimson bg-red-50 px-4 py-3 text-sm text-crimson"
            >
              <p className="font-bold">
                {serverError ? lf.errors[serverError] : lf.errors.bannerTitle}
              </p>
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
                  disabled={submitting}
                  aria-invalid={Boolean(errors.phone)}
                  className={`min-h-12 w-full rounded-lg border bg-white py-2.5 pl-10 pr-3.5 text-base text-stone-900 placeholder:text-stone-400 focus:outline-2 focus:outline-offset-0 focus:outline-forest disabled:opacity-60 ${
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
              disabled={submitting}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-forest px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting && (
                <Loader2 className="h-5 w-5 shrink-0 animate-spin" />
              )}
              <span>{submitting ? lf.submittingBtn : lf.submitBtn}</span>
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
