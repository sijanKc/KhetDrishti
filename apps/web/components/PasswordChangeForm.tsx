"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { PasswordField } from "@/components/PasswordField";
import { useLanguage } from "@/components/LanguageProvider";
import { changePasswordSchema, extractFieldErrors } from "@/lib/validation";

type PasswordFieldName =
  | "currentPassword"
  | "newPassword"
  | "confirmPassword";
type PasswordServerError =
  | "incorrectCurrentPassword"
  | "tooManyAttempts"
  | "networkError"
  | "serverError";

export function PasswordChangeForm({ forced = false }: { forced?: boolean }) {
  const router = useRouter();
  const { t } = useLanguage();
  const text = t.passwordChange;
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<PasswordFieldName, keyof typeof text.errors>>
  >({});
  const [serverError, setServerError] = useState<PasswordServerError | null>(
    null
  );
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function updateField(field: PasswordFieldName, value: string) {
    setPasswords((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) {
      return;
    }

    setServerError(null);
    setSuccess(false);
    const parsed = changePasswordSchema.safeParse(passwords);
    if (!parsed.success) {
      const errors = extractFieldErrors(parsed.error);
      setFieldErrors({
        currentPassword:
          errors.currentPassword === "currentPasswordRequired"
            ? "currentPasswordRequired"
            : undefined,
        newPassword:
          errors.newPassword === "newPasswordLength"
            ? "newPasswordLength"
            : undefined,
        confirmPassword:
          errors.confirmPassword === "confirmPasswordMismatch"
            ? "confirmPasswordMismatch"
            : undefined,
      });
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const response = await fetch("/api/profile/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (response.status === 429) {
        setServerError("tooManyAttempts");
        return;
      }
      if (response.status === 400) {
        setServerError("incorrectCurrentPassword");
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
        setSuccess(true);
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
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
        {forced ? text.forcedTitle : text.normalTitle}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-stone-600">
        {text.subtitle}
      </p>
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        {serverError && (
          <p
            role="alert"
            aria-live="polite"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {text.errors[serverError]}
          </p>
        )}
        {success && (
          <p role="status" aria-live="polite" className="text-sm text-forest">
            {text.success}
          </p>
        )}

        <PasswordField
          id="currentPassword"
          label={forced ? text.currentLabel : text.currentNormalLabel}
          value={passwords.currentPassword}
          placeholder={text.currentPlaceholder}
          autoComplete="current-password"
          error={
            fieldErrors.currentPassword
              ? text.errors[fieldErrors.currentPassword]
              : undefined
          }
          showLabel={t.registerForm.showPassword}
          hideLabel={t.registerForm.hidePassword}
          disabled={submitting}
          required
          onChange={(value) => updateField("currentPassword", value)}
        />
        <PasswordField
          id="newPassword"
          label={text.newLabel}
          value={passwords.newPassword}
          placeholder={text.newPlaceholder}
          autoComplete="new-password"
          error={
            fieldErrors.newPassword
              ? text.errors[fieldErrors.newPassword]
              : undefined
          }
          showLabel={t.registerForm.showPassword}
          hideLabel={t.registerForm.hidePassword}
          disabled={submitting}
          required
          onChange={(value) => updateField("newPassword", value)}
        />
        <PasswordField
          id="confirmPassword"
          label={text.confirmLabel}
          value={passwords.confirmPassword}
          placeholder={text.confirmPlaceholder}
          autoComplete="new-password"
          error={
            fieldErrors.confirmPassword
              ? text.errors[fieldErrors.confirmPassword]
              : undefined
          }
          showLabel={t.registerForm.showPassword}
          hideLabel={t.registerForm.hidePassword}
          disabled={submitting}
          required
          onChange={(value) => updateField("confirmPassword", value)}
        />

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-forest px-5 py-3 text-base font-semibold text-white hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:opacity-70"
        >
          {submitting && <Loader2 className="h-5 w-5 animate-spin" />}
          {submitting ? text.submittingBtn : text.submitBtn}
        </button>
      </form>
      {!forced && (
        <Link
          href="/expert"
          className="mt-5 inline-flex min-h-11 items-center rounded-lg px-3 font-semibold text-forest underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
        >
          {text.backToExpert}
        </Link>
      )}
    </div>
  );
}
