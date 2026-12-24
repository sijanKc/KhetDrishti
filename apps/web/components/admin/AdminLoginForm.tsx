"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { AlertCircle, Loader2, Shield } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { PasswordField } from "@/components/PasswordField";

export function AdminLoginForm() {
  const { t } = useLanguage();
  const at = t.admin.login;

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [phoneError, setPhoneError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) {
      return;
    }

    const trimmedPhone = phone.trim();
    let hasError = false;

    if (!trimmedPhone) {
      setPhoneError(at.errors.phoneRequired);
      hasError = true;
    } else {
      setPhoneError(undefined);
    }

    if (!password) {
      setPasswordError(at.errors.passwordRequired);
      hasError = true;
    } else {
      setPasswordError(undefined);
    }

    if (hasError) {
      setFormError(undefined);
      return;
    }

    setSubmitting(true);
    setFormError(undefined);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: trimmedPhone, password }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        redirectTo?: string;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        if (response.status === 429) {
          setFormError(at.errors.tooManyAttempts);
        } else if (response.status === 401) {
          setFormError(at.errors.invalidCredentials);
        } else {
          setFormError(data.error || at.errors.serverError);
        }
        setSubmitting(false);
        return;
      }

      // Full navigation ensures fresh server state and cookies.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign(data.redirectTo || "/admin");
    } catch {
      setFormError(at.errors.networkError);
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#14532D] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-white p-6 shadow-xl sm:p-8">
        <div className="flex flex-col items-center text-center">
          <Image
            src="/logo.png"
            alt={t.brand.logoAlt}
            width={56}
            height={56}
            className="h-14 w-14 rounded-full object-contain"
            priority
          />
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#14532D]/10 px-3 py-1 text-xs font-semibold text-[#14532D]">
            <Shield className="h-3.5 w-3.5" />
            <span>Admin</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-stone-900">
            {at.title}
          </h1>
          <p className="mt-1 text-sm text-stone-600">{at.subtitle}</p>
        </div>

        {formError && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-lg border border-crimson/30 bg-crimson/5 px-3.5 py-3 text-sm font-medium text-crimson"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-phone"
              className="block text-sm font-semibold text-stone-800"
            >
              {at.phoneLabel} <span className="text-crimson">*</span>
            </label>
            <input
              id="admin-phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (phoneError) setPhoneError(undefined);
              }}
              placeholder={at.phonePlaceholder}
              aria-invalid={Boolean(phoneError)}
              className={`mt-1.5 min-h-12 w-full rounded-lg border bg-white px-3.5 py-2.5 text-base text-stone-900 placeholder:text-stone-400 focus:outline-2 focus:outline-offset-0 focus:outline-[#14532D] ${
                phoneError ? "border-crimson" : "border-stone-300"
              }`}
            />
            {phoneError && (
              <p role="alert" className="mt-1.5 text-sm font-medium text-crimson">
                {phoneError}
              </p>
            )}
          </div>

          <PasswordField
            id="admin-password"
            label={at.passwordLabel}
            value={password}
            placeholder={at.passwordPlaceholder}
            autoComplete="current-password"
            error={passwordError}
            showLabel={t.registerForm.showPassword}
            hideLabel={t.registerForm.hidePassword}
            onChange={(nextValue) => {
              setPassword(nextValue);
              if (passwordError) setPasswordError(undefined);
            }}
          />

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#14532D] px-4 py-2.5 text-base font-semibold text-white transition-colors hover:bg-[#14532D]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{submitting ? at.submittingBtn : at.submitBtn}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
