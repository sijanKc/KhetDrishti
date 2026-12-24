"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, MapPin, Phone, User } from "lucide-react";
import { AuthShell } from "@/components/AuthShell";
import { useLanguage } from "@/components/LanguageProvider";
import { PasswordField } from "@/components/PasswordField";
import { PROVINCES } from "@/lib/nepal-locations";
import {
  extractFieldErrors,
  registerSchema,
  type RegisterFieldErrorKey,
} from "@/lib/validation";

type ProvinceKey = keyof typeof PROVINCES;

type RegisterErrorKey =
  | RegisterFieldErrorKey
  | "invalidFields"
  | "networkError"
  | "serverError";

interface FormErrors {
  name?: RegisterFieldErrorKey;
  phone?: RegisterFieldErrorKey;
  password?: RegisterFieldErrorKey;
  confirmPassword?: RegisterFieldErrorKey;
  province?: RegisterFieldErrorKey;
  district?: RegisterFieldErrorKey;
  palika?: RegisterFieldErrorKey;
  consent?: RegisterFieldErrorKey;
}

const KNOWN_FIELD_ERRORS = new Set<string>([
  "fullNameLength",
  "phoneInvalid",
  "phoneTaken",
  "passwordLength",
  "confirmPasswordMismatch",
  "provinceRequired",
  "districtRequired",
  "palikaMaxLength",
  "consentRequired",
]);

function asFieldErrorKey(value: string | undefined): RegisterFieldErrorKey | undefined {
  if (value && KNOWN_FIELD_ERRORS.has(value)) {
    return value as RegisterFieldErrorKey;
  }
  return undefined;
}

function mapRecordToFormErrors(record: Record<string, string>): FormErrors {
  const mapped: FormErrors = {};
  const nameErr = asFieldErrorKey(record.name);
  const phoneErr = asFieldErrorKey(record.phone);
  const passwordErr = asFieldErrorKey(record.password);
  const confirmPasswordErr = asFieldErrorKey(record.confirmPassword);
  const provinceErr = asFieldErrorKey(record.province);
  const districtErr = asFieldErrorKey(record.district);
  const palikaErr = asFieldErrorKey(record.palika);
  const consentErr = asFieldErrorKey(record.consent);

  if (nameErr) mapped.name = nameErr;
  if (phoneErr) mapped.phone = phoneErr;
  if (passwordErr) mapped.password = passwordErr;
  if (confirmPasswordErr) mapped.confirmPassword = confirmPasswordErr;
  if (provinceErr) mapped.province = provinceErr;
  if (districtErr) mapped.district = districtErr;
  if (palikaErr) mapped.palika = palikaErr;
  if (consentErr) mapped.consent = consentErr;

  return mapped;
}

const PROVINCE_KEYS = Object.keys(PROVINCES) as ProvinceKey[];

// Small numbered heading matching the editorial style of the landing page.
function SectionHeading({
  number,
  title,
}: {
  number: string;
  title: string;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-stone-200 pb-2.5">
      <span className="text-sm font-bold text-forest">{number}</span>
      <h2 className="text-base font-bold text-stone-900">{title}</h2>
    </div>
  );
}

// Farmer registration form backed by POST /api/register with shared Zod validation.
export function RegisterForm() {
  const router = useRouter();
  const { t } = useLanguage();
  const rf = t.registerForm;

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [province, setProvince] = useState("");
  const [district, setDistrict] = useState("");
  const [palika, setPalika] = useState("");
  const [consent, setConsent] = useState(false);

  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState<RegisterErrorKey | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Districts list updates automatically based on the selected province.
  const availableDistricts = province ? (PROVINCES[province] ?? []) : [];

  // Reset district to empty whenever the user picks a different province.
  function handleProvinceChange(nextProvince: string) {
    setProvince(nextProvince);
    setDistrict("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) {
      return;
    }

    setFormError(null);

    const payload = {
      name: fullName,
      phone,
      password,
      confirmPassword,
      province,
      district,
      palika: palika.trim() === "" ? undefined : palika,
      consent,
    };

    const parsed = registerSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(mapRecordToFormErrors(extractFieldErrors(parsed.error)));
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.status === 201) {
        router.push("/login?registered=1");
        return;
      }

      let data: { fieldErrors?: Record<string, string> } | null = null;
      try {
        data = (await response.json()) as {
          fieldErrors?: Record<string, string>;
        };
      } catch {
        data = null;
      }

      if (response.status === 400 || response.status === 409) {
        if (data?.fieldErrors) {
          const nextFieldErrors = mapRecordToFormErrors(data.fieldErrors);
          setErrors(nextFieldErrors);
          if (data.fieldErrors._form === "invalidFields") {
            setFormError("invalidFields");
          }
          return;
        }
        setFormError("serverError");
        return;
      }

      setFormError("serverError");
    } catch {
      setFormError("networkError");
    } finally {
      setSubmitting(false);
    }
  }

  const hasFieldErrors = Object.keys(errors).length > 0;

  return (
    <AuthShell
      heading={rf.sidebar.heading}
      body={rf.sidebar.body}
      points={rf.sidebar.points}
      maxWidthClass="max-w-5xl"
    >
      <div>
        <div className="border-b border-stone-200 pb-5">
          <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
            {rf.title}
          </h1>
          <div aria-hidden="true" className="mt-3 h-1 w-14 bg-crimson" />
          <p className="mt-3 text-base text-stone-600">{rf.subtitle}</p>
        </div>

        {(hasFieldErrors || formError) && (
          <div
            role="alert"
            className="mt-6 border-l-4 border-l-crimson bg-red-50 px-4 py-3 text-sm text-crimson"
          >
            <p className="font-bold">
              {formError ? rf.errors[formError] : rf.errors.bannerTitle}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-8">
          {/* Section 01: Personal & Account */}
          <div className="space-y-5">
            <SectionHeading
              number={rf.sections.personalNum}
              title={rf.sections.personalTitle}
            />

            <div className="grid gap-5 sm:grid-cols-2">
              {/* 1. Full name */}
              <div>
                <label
                  htmlFor="fullName"
                  className="block text-sm font-semibold text-stone-800"
                >
                  {rf.fullNameLabel} <span className="text-crimson">*</span>
                </label>
                <div className="relative mt-1.5">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={rf.fullNamePlaceholder}
                    autoComplete="name"
                    maxLength={60}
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
                    {rf.errors[errors.name]}
                  </p>
                )}
              </div>

              {/* 2. Phone */}
              <div>
                <label
                  htmlFor="phone"
                  className="block text-sm font-semibold text-stone-800"
                >
                  {rf.phoneLabel} <span className="text-crimson">*</span>
                </label>
                <div className="relative mt-1.5">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    id="phone"
                    type="tel"
                    inputMode="numeric"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={rf.phonePlaceholder}
                    autoComplete="tel"
                    maxLength={10}
                    disabled={submitting}
                    aria-invalid={Boolean(errors.phone)}
                    className={`min-h-12 w-full rounded-lg border bg-white py-2.5 pl-10 pr-3.5 text-base text-stone-900 placeholder:text-stone-400 focus:outline-2 focus:outline-offset-0 focus:outline-forest disabled:opacity-60 ${
                      errors.phone ? "border-crimson" : "border-stone-300"
                    }`}
                  />
                </div>
                <p className="mt-1 text-xs text-stone-500">{rf.phoneHint}</p>
                {errors.phone && (
                  <p
                    role="alert"
                    className="mt-1.5 text-sm font-medium text-crimson"
                  >
                    {rf.errors[errors.phone]}
                  </p>
                )}
              </div>
            </div>

            {/* 3 & 4. Password + Confirm password */}
            <div className="grid gap-5 sm:grid-cols-2">
              <PasswordField
                id="password"
                label={rf.passwordLabel}
                value={password}
                placeholder={rf.passwordPlaceholder}
                autoComplete="new-password"
                error={errors.password ? rf.errors[errors.password] : undefined}
                showLabel={rf.showPassword}
                hideLabel={rf.hidePassword}
                onChange={setPassword}
              />
              <PasswordField
                id="confirmPassword"
                label={rf.confirmPasswordLabel}
                value={confirmPassword}
                placeholder={rf.confirmPasswordPlaceholder}
                autoComplete="new-password"
                error={
                  errors.confirmPassword
                    ? rf.errors[errors.confirmPassword]
                    : undefined
                }
                showLabel={rf.showPassword}
                hideLabel={rf.hidePassword}
                onChange={setConfirmPassword}
              />
            </div>
          </div>

          {/* Section 02: Location */}
          <div className="space-y-5">
            <SectionHeading
              number={rf.sections.locationNum}
              title={rf.sections.locationTitle}
            />

            {/* 5 & 6. Cascading Province -> District */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="province"
                  className="block text-sm font-semibold text-stone-800"
                >
                  {rf.provinceLabel} <span className="text-crimson">*</span>
                </label>
                <select
                  id="province"
                  value={province}
                  onChange={(e) => handleProvinceChange(e.target.value)}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.province)}
                  className={`mt-1.5 min-h-12 w-full rounded-lg border bg-white px-3.5 py-2.5 text-base text-stone-900 focus:outline-2 focus:outline-offset-0 focus:outline-forest disabled:opacity-60 ${
                    errors.province ? "border-crimson" : "border-stone-300"
                  }`}
                >
                  <option value="">{rf.provincePlaceholder}</option>
                  {PROVINCE_KEYS.map((key) => (
                    <option key={key} value={key}>
                      {rf.provinces[key as keyof typeof rf.provinces] ?? key}
                    </option>
                  ))}
                </select>
                {errors.province && (
                  <p
                    role="alert"
                    className="mt-1.5 text-sm font-medium text-crimson"
                  >
                    {rf.errors[errors.province]}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="district"
                  className="block text-sm font-semibold text-stone-800"
                >
                  {rf.districtLabel} <span className="text-crimson">*</span>
                </label>
                <select
                  id="district"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  disabled={!province || submitting}
                  aria-invalid={Boolean(errors.district)}
                  className={`mt-1.5 min-h-12 w-full rounded-lg border px-3.5 py-2.5 text-base focus:outline-2 focus:outline-offset-0 focus:outline-forest disabled:cursor-not-allowed disabled:bg-stone-100 disabled:text-stone-500 ${
                    errors.district
                      ? "border-crimson bg-white text-stone-900"
                      : "border-stone-300 bg-white text-stone-900"
                  }`}
                >
                  <option value="">
                    {province
                      ? rf.districtPlaceholder
                      : rf.districtDisabledHint}
                  </option>
                  {availableDistricts.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                {errors.district && (
                  <p
                    role="alert"
                    className="mt-1.5 text-sm font-medium text-crimson"
                  >
                    {rf.errors[errors.district]}
                  </p>
                )}
              </div>
            </div>

            {/* 7. Palika (optional) */}
            <div>
              <label
                htmlFor="palika"
                className="block text-sm font-semibold text-stone-800"
              >
                {rf.palikaLabel}{" "}
                <span className="font-normal text-stone-500">
                  {rf.optionalTag}
                </span>
              </label>
              <div className="relative mt-1.5">
                <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  id="palika"
                  type="text"
                  value={palika}
                  onChange={(e) => setPalika(e.target.value)}
                  placeholder={rf.palikaPlaceholder}
                  maxLength={80}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.palika)}
                  className={`min-h-12 w-full rounded-lg border bg-white py-2.5 pl-10 pr-3.5 text-base text-stone-900 placeholder:text-stone-400 focus:outline-2 focus:outline-offset-0 focus:outline-forest disabled:opacity-60 ${
                    errors.palika ? "border-crimson" : "border-stone-300"
                  }`}
                />
              </div>
              {errors.palika && (
                <p
                  role="alert"
                  className="mt-1.5 text-sm font-medium text-crimson"
                >
                  {rf.errors[errors.palika]}
                </p>
              )}
            </div>
          </div>

          {/* Required consent checkbox */}
          <div className="border-t border-stone-200 pt-5">
            <label
              className={`flex min-h-12 cursor-pointer items-start gap-3 rounded-lg border p-4 ${
                errors.consent
                  ? "border-crimson bg-red-50/40"
                  : "border-forest/20 bg-mint-soft/70"
              }`}
            >
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                disabled={submitting}
                aria-invalid={Boolean(errors.consent)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-forest"
              />
              <span className="text-sm leading-relaxed text-stone-800">
                {rf.consentText} <span className="text-crimson">*</span>
              </span>
            </label>
            {errors.consent && (
              <p
                role="alert"
                className="mt-1.5 text-sm font-medium text-crimson"
              >
                {rf.errors[errors.consent]}
              </p>
            )}
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-forest px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting && <Loader2 className="h-5 w-5 shrink-0 animate-spin" />}
            <span>{submitting ? rf.submittingBtn : rf.submitBtn}</span>
          </button>

          {/* Footer links below form */}
          <div className="flex flex-col items-center justify-between gap-2 border-t border-stone-200 pt-5 text-sm text-stone-600 sm:flex-row">
            <p>
              {rf.alreadyRegistered}{" "}
              <Link
                href="/login"
                className="font-semibold text-forest underline underline-offset-4 hover:text-forest-dark"
              >
                {rf.loginLink}
              </Link>
            </p>
            <Link
              href="/"
              className="inline-flex min-h-10 items-center gap-1.5 font-medium text-stone-700 hover:text-forest hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{rf.backHome}</span>
            </Link>
          </div>
        </form>
      </div>
    </AuthShell>
  );
}
