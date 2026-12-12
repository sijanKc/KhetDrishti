"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Phone,
  Sprout,
  User,
} from "lucide-react";
import { AuthShell } from "@/components/AuthShell";
import { useLanguage } from "@/components/LanguageProvider";
import { PasswordField } from "@/components/PasswordField";
import { PROVINCES } from "@/lib/nepal-locations";

type CropKey = "potato" | "tomato" | "maize" | "other";
type LandUnit = "Ropani" | "Aana" | "Kattha" | "Bigha";
type ProvinceKey = keyof typeof PROVINCES;

interface FormErrors {
  fullName?: "fullNameLength";
  phone?: "phoneInvalid";
  password?: "passwordLength";
  confirmPassword?: "confirmPasswordMismatch";
  province?: "provinceRequired";
  district?: "districtRequired";
  crops?: "cropsRequired";
  landArea?: "landAreaPositive";
  landUnit?: "landUnitRequired";
  consent?: "consentRequired";
}

const CROP_KEYS: CropKey[] = ["potato", "tomato", "maize", "other"];
const LAND_UNITS: LandUnit[] = ["Ropani", "Aana", "Kattha", "Bigha"];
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

// Frontend-only farmer registration form styled to match the KhetDrishti landing page.
export function RegisterForm() {
  const { t } = useLanguage();
  const rf = t.registerForm;

  // Form field state
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [province, setProvince] = useState("");
  const [district, setDistrict] = useState("");
  const [palika, setPalika] = useState("");
  const [crops, setCrops] = useState<CropKey[]>([]);
  const [landArea, setLandArea] = useState("");
  const [landUnit, setLandUnit] = useState<"" | LandUnit>("");
  const [smartphone, setSmartphone] = useState<"" | "yes" | "no">("");
  const [consent, setConsent] = useState(false);

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  // Districts list updates automatically based on the selected province.
  const availableDistricts = province ? (PROVINCES[province] ?? []) : [];

  // Toggle a crop checkbox in the selected crops array.
  function toggleCrop(crop: CropKey) {
    setCrops((prev) =>
      prev.includes(crop)
        ? prev.filter((item) => item !== crop)
        : [...prev, crop]
    );
  }

  // Reset district to empty whenever the user picks a different province.
  function handleProvinceChange(nextProvince: string) {
    setProvince(nextProvince);
    setDistrict("");
  }

  // Validate every field against the registration rules (stores error keys for live translation).
  function validateForm(): FormErrors {
    const nextErrors: FormErrors = {};
    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 2 || trimmedName.length > 60) {
      nextErrors.fullName = "fullNameLength";
    }

    if (!/^(98|97)\d{8}$/.test(trimmedPhone)) {
      nextErrors.phone = "phoneInvalid";
    }

    if (password.length < 8) {
      nextErrors.password = "passwordLength";
    }

    if (confirmPassword !== password || confirmPassword.length === 0) {
      nextErrors.confirmPassword = "confirmPasswordMismatch";
    }

    if (!province) {
      nextErrors.province = "provinceRequired";
    }

    if (!district) {
      nextErrors.district = "districtRequired";
    }

    if (crops.length === 0) {
      nextErrors.crops = "cropsRequired";
    }

    // If the user entered a land area number, validate > 0 and require a unit.
    if (landArea.trim() !== "") {
      const parsedArea = Number(landArea);
      if (!Number.isFinite(parsedArea) || parsedArea <= 0) {
        nextErrors.landArea = "landAreaPositive";
      }
      if (!landUnit) {
        nextErrors.landUnit = "landUnitRequired";
      }
    }

    if (!consent) {
      nextErrors.consent = "consentRequired";
    }

    return nextErrors;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  const errorList = Object.values(errors).filter(Boolean);

  return (
    <AuthShell
      heading={rf.sidebar.heading}
      body={rf.sidebar.body}
      points={rf.sidebar.points}
      maxWidthClass="max-w-5xl"
    >
      {submitted ? (
        <div className="py-4">
          <div className="flex items-center gap-3 text-forest">
            <CheckCircle2 className="h-7 w-7 shrink-0" />
            <span className="border-b-2 border-crimson pb-0.5 text-xs font-bold uppercase text-crimson">
              {rf.success.badge}
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-bold text-stone-900">
            {rf.success.title}
          </h1>
          <p className="mt-2 text-base leading-relaxed text-stone-700">
            {rf.success.message}
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="inline-flex min-h-12 items-center justify-center rounded-lg border border-forest px-5 text-base font-semibold text-forest transition-colors hover:bg-mint/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              {rf.success.editAgain}
            </button>
            <Link
              href="/"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-forest px-5 text-base font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              <ArrowLeft className="h-5 w-5" />
              <span>{rf.backHome}</span>
            </Link>
          </div>
        </div>
      ) : (
        <div>
          <div className="border-b border-stone-200 pb-5">
            <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
              {rf.title}
            </h1>
            <div aria-hidden="true" className="mt-3 h-1 w-14 bg-crimson" />
            <p className="mt-3 text-base text-stone-600">{rf.subtitle}</p>
          </div>

          {/* Summary error banner if validation fails */}
          {errorList.length > 0 && (
            <div
              role="alert"
              className="mt-6 border-l-4 border-l-crimson bg-red-50 px-4 py-3 text-sm text-crimson"
            >
              <p className="font-bold">{rf.errors.bannerTitle}</p>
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
                      aria-invalid={Boolean(errors.fullName)}
                      className={`min-h-12 w-full rounded-lg border bg-white py-2.5 pl-10 pr-3.5 text-base text-stone-900 placeholder:text-stone-400 focus:outline-2 focus:outline-offset-0 focus:outline-forest ${
                        errors.fullName ? "border-crimson" : "border-stone-300"
                      }`}
                    />
                  </div>
                  {errors.fullName && (
                    <p
                      role="alert"
                      className="mt-1.5 text-sm font-medium text-crimson"
                    >
                      {rf.errors[errors.fullName]}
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
                      aria-invalid={Boolean(errors.phone)}
                      className={`min-h-12 w-full rounded-lg border bg-white py-2.5 pl-10 pr-3.5 text-base text-stone-900 placeholder:text-stone-400 focus:outline-2 focus:outline-offset-0 focus:outline-forest ${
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
                  error={
                    errors.password ? rf.errors[errors.password] : undefined
                  }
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
                    aria-invalid={Boolean(errors.province)}
                    className={`mt-1.5 min-h-12 w-full rounded-lg border bg-white px-3.5 py-2.5 text-base text-stone-900 focus:outline-2 focus:outline-offset-0 focus:outline-forest ${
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
                    disabled={!province}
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
                    className="min-h-12 w-full rounded-lg border border-stone-300 bg-white py-2.5 pl-10 pr-3.5 text-base text-stone-900 placeholder:text-stone-400 focus:outline-2 focus:outline-offset-0 focus:outline-forest"
                  />
                </div>
              </div>
            </div>

            {/* Section 03: Farming & Land */}
            <div className="space-y-5">
              <SectionHeading
                number={rf.sections.farmingNum}
                title={rf.sections.farmingTitle}
              />

              {/* 8. Crops checkboxes */}
              <fieldset>
                <legend className="text-sm font-semibold text-stone-800">
                  {rf.cropsLabel} <span className="text-crimson">*</span>
                </legend>
                <p className="mt-0.5 text-xs text-stone-500">{rf.cropsHint}</p>

                <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {CROP_KEYS.map((cropKey) => {
                    const checked = crops.includes(cropKey);
                    return (
                      <label
                        key={cropKey}
                        className={`flex min-h-12 cursor-pointer items-center gap-2.5 rounded-lg border px-3.5 py-2 text-base font-medium transition-colors ${
                          checked
                            ? "border-forest bg-mint/65 text-forest"
                            : "border-stone-300 bg-white text-stone-800 hover:bg-mint-soft"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCrop(cropKey)}
                          className="h-5 w-5 accent-forest"
                        />
                        <Sprout className="h-4 w-4 shrink-0 text-forest/70" />
                        <span>{rf.cropOptions[cropKey]}</span>
                      </label>
                    );
                  })}
                </div>
                {errors.crops && (
                  <p
                    role="alert"
                    className="mt-1.5 text-sm font-medium text-crimson"
                  >
                    {rf.errors[errors.crops]}
                  </p>
                )}
              </fieldset>

              {/* 9. Land area + Unit */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="landArea"
                    className="block text-sm font-semibold text-stone-800"
                  >
                    {rf.landAreaLabel}{" "}
                    <span className="font-normal text-stone-500">
                      {rf.optionalTag}
                    </span>
                  </label>
                  <input
                    id="landArea"
                    type="number"
                    step="any"
                    min="0"
                    value={landArea}
                    onChange={(e) => setLandArea(e.target.value)}
                    placeholder={rf.landAreaPlaceholder}
                    aria-invalid={Boolean(errors.landArea)}
                    className={`mt-1.5 min-h-12 w-full rounded-lg border bg-white px-3.5 py-2.5 text-base text-stone-900 placeholder:text-stone-400 focus:outline-2 focus:outline-offset-0 focus:outline-forest ${
                      errors.landArea ? "border-crimson" : "border-stone-300"
                    }`}
                  />
                  {errors.landArea && (
                    <p
                      role="alert"
                      className="mt-1.5 text-sm font-medium text-crimson"
                    >
                      {rf.errors[errors.landArea]}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="landUnit"
                    className="block text-sm font-semibold text-stone-800"
                  >
                    {rf.landUnitLabel}
                    {landArea.trim() !== "" && (
                      <span className="text-crimson"> *</span>
                    )}
                  </label>
                  <select
                    id="landUnit"
                    value={landUnit}
                    onChange={(e) =>
                      setLandUnit(e.target.value as "" | LandUnit)
                    }
                    aria-invalid={Boolean(errors.landUnit)}
                    className={`mt-1.5 min-h-12 w-full rounded-lg border bg-white px-3.5 py-2.5 text-base text-stone-900 focus:outline-2 focus:outline-offset-0 focus:outline-forest ${
                      errors.landUnit ? "border-crimson" : "border-stone-300"
                    }`}
                  >
                    <option value="">{rf.landUnitPlaceholder}</option>
                    {LAND_UNITS.map((unit) => (
                      <option key={unit} value={unit}>
                        {rf.landUnits[unit]}
                      </option>
                    ))}
                  </select>
                  {errors.landUnit && (
                    <p
                      role="alert"
                      className="mt-1.5 text-sm font-medium text-crimson"
                    >
                      {rf.errors[errors.landUnit]}
                    </p>
                  )}
                </div>
              </div>

              {/* 10. Smartphone (optional Yes / No) */}
              <fieldset>
                <legend className="text-sm font-semibold text-stone-800">
                  {rf.smartphoneLabel}{" "}
                  <span className="font-normal text-stone-500">
                    {rf.optionalTag}
                  </span>
                </legend>
                <div className="mt-2.5 grid grid-cols-2 gap-3 sm:max-w-xs">
                  {(
                    [
                      { value: "yes", label: rf.smartphoneYes },
                      { value: "no", label: rf.smartphoneNo },
                    ] as const
                  ).map((option) => (
                    <label
                      key={option.value}
                      className={`flex min-h-12 cursor-pointer items-center gap-2.5 rounded-lg border px-4 py-2 text-base font-medium transition-colors ${
                        smartphone === option.value
                          ? "border-forest bg-mint/65 text-forest"
                          : "border-stone-300 bg-white text-stone-800 hover:bg-mint-soft"
                      }`}
                    >
                      <input
                        type="radio"
                        name="smartphone"
                        value={option.value}
                        checked={smartphone === option.value}
                        onChange={() => setSmartphone(option.value)}
                        className="h-5 w-5 accent-forest"
                      />
                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>

            {/* 11. Required consent checkbox */}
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
              className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-forest px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              {rf.submitBtn}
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
      )}
    </AuthShell>
  );
}
