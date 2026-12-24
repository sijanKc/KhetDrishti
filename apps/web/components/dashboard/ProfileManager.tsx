"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, MapPin, User } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { LogoutButton } from "@/components/LogoutButton";
import { PasswordField } from "@/components/PasswordField";
import { formatDate } from "@/lib/format";
import { PROVINCES } from "@/lib/nepal-locations";
import {
  changePasswordSchema,
  extractFieldErrors,
  updateProfileSchema,
} from "@/lib/validation";

export interface ProfileData {
  name: string;
  maskedPhone: string;
  province: string;
  district: string;
  palika: string;
  memberSince: string;
}

type ProfileErrorKey =
  | "fullNameLength"
  | "districtRequired"
  | "palikaMaxLength"
  | "serverError"
  | "networkError";

type PasswordErrorKey =
  | "currentPasswordRequired"
  | "newPasswordLength"
  | "confirmPasswordMismatch"
  | "wrongPassword"
  | "tooManyAttempts"
  | "serverError"
  | "networkError";

export function ProfileManager({
  initialProfile,
}: {
  initialProfile: ProfileData;
}) {
  const { lang, t } = useLanguage();
  const pt = t.dashboard.profile;
  const rf = t.registerForm;

  const [name, setName] = useState(initialProfile.name);
  const [district, setDistrict] = useState(initialProfile.district);
  const [palika, setPalika] = useState(initialProfile.palika);

  const [profileErrors, setProfileErrors] = useState<
    Record<string, ProfileErrorKey>
  >({});
  const [profileStatus, setProfileStatus] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<ProfileErrorKey | null>(
    null
  );
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [passwordErrors, setPasswordErrors] = useState<
    Record<string, PasswordErrorKey>
  >({});
  const [passwordStatus, setPasswordStatus] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<PasswordErrorKey | null>(
    null
  );
  const [changingPassword, setChangingPassword] = useState(false);

  const availableDistricts = Object.hasOwn(PROVINCES, initialProfile.province)
    ? PROVINCES[initialProfile.province]
    : [];

  const provinceLabel =
    rf.provinces[initialProfile.province as keyof typeof rf.provinces] ??
    initialProfile.province;

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savingProfile) {
      return;
    }

    setProfileStatus(null);
    setProfileError(null);

    const payload = {
      name,
      district,
      palika: palika.trim() === "" ? null : palika.trim(),
    };

    const parsed = updateProfileSchema.safeParse(payload);
    if (!parsed.success) {
      const raw = extractFieldErrors(parsed.error);
      const mapped: Record<string, ProfileErrorKey> = {};
      if (raw.name === "fullNameLength") mapped.name = "fullNameLength";
      if (raw.district === "districtRequired")
        mapped.district = "districtRequired";
      if (raw.palika === "palikaMaxLength") mapped.palika = "palikaMaxLength";
      setProfileErrors(mapped);
      return;
    }

    setProfileErrors({});
    setSavingProfile(true);

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          fieldErrors?: Record<string, string>;
        } | null;
        if (data?.fieldErrors) {
          const mapped: Record<string, ProfileErrorKey> = {};
          if (data.fieldErrors.name === "fullNameLength")
            mapped.name = "fullNameLength";
          if (data.fieldErrors.district === "districtRequired")
            mapped.district = "districtRequired";
          if (data.fieldErrors.palika === "palikaMaxLength")
            mapped.palika = "palikaMaxLength";
          setProfileErrors(mapped);
        } else {
          setProfileError("serverError");
        }
        return;
      }

      setProfileStatus(pt.savedMsg);
    } catch {
      setProfileError("networkError");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (changingPassword) {
      return;
    }

    setPasswordStatus(null);
    setPasswordError(null);

    const parsed = changePasswordSchema.safeParse({
      currentPassword,
      newPassword,
      confirmPassword,
    });

    if (!parsed.success) {
      const raw = extractFieldErrors(parsed.error);
      const mapped: Record<string, PasswordErrorKey> = {};
      if (raw.currentPassword === "currentPasswordRequired")
        mapped.currentPassword = "currentPasswordRequired";
      if (raw.newPassword === "newPasswordLength")
        mapped.newPassword = "newPasswordLength";
      if (raw.confirmPassword === "confirmPasswordMismatch")
        mapped.confirmPassword = "confirmPasswordMismatch";
      setPasswordErrors(mapped);
      return;
    }

    setPasswordErrors({});
    setChangingPassword(true);

    try {
      const response = await fetch("/api/profile/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      if (response.status === 429) {
        setPasswordError("tooManyAttempts");
        return;
      }

      if (response.status === 400) {
        const data = (await response.json().catch(() => null)) as {
          fieldErrors?: Record<string, string>;
        } | null;
        if (data?.fieldErrors) {
          const mapped: Record<string, PasswordErrorKey> = {};
          if (data.fieldErrors.currentPassword === "currentPasswordRequired")
            mapped.currentPassword = "currentPasswordRequired";
          if (data.fieldErrors.newPassword === "newPasswordLength")
            mapped.newPassword = "newPasswordLength";
          if (data.fieldErrors.confirmPassword === "confirmPasswordMismatch")
            mapped.confirmPassword = "confirmPasswordMismatch";
          setPasswordErrors(mapped);
        } else {
          setPasswordError("wrongPassword");
        }
        return;
      }

      if (!response.ok) {
        setPasswordError("serverError");
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordStatus(pt.passwordChangedMsg);
    } catch {
      setPasswordError("networkError");
    } finally {
      setChangingPassword(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
          {pt.title}
        </h1>
        <div aria-hidden="true" className="mt-2.5 h-1 w-14 bg-crimson" />
        <p className="mt-3 text-base text-stone-600">{pt.subtitle}</p>
      </div>

      {/* Personal profile form */}
      <form
        onSubmit={handleProfileSubmit}
        noValidate
        className="space-y-5 rounded-2xl border border-forest/15 bg-white p-5 shadow-xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
          <h2 className="text-lg font-bold text-stone-900">{pt.infoTitle}</h2>
          <p className="text-xs font-medium text-stone-500">
            {pt.memberSinceLabel}: {formatDate(initialProfile.memberSince, lang)}
          </p>
        </div>

        <div aria-live="polite">
          {profileStatus && (
            <p
              role="status"
              className="flex items-center gap-2 rounded-lg border border-forest/30 bg-mint-soft px-4 py-3 text-sm font-semibold text-forest"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{profileStatus}</span>
            </p>
          )}
          {profileError && (
            <p
              role="alert"
              className="rounded-lg border-l-4 border-l-crimson bg-red-50 px-4 py-3 text-sm font-semibold text-crimson"
            >
              {pt.errors[profileError]}
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {/* Editable name */}
          <div className="sm:col-span-2">
            <label
              htmlFor="profileName"
              className="block text-sm font-semibold text-stone-800"
            >
              {pt.nameLabel} <span className="text-crimson">*</span>
            </label>
            <div className="relative mt-1.5">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                id="profileName"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={60}
                disabled={savingProfile}
                aria-invalid={Boolean(profileErrors.name)}
                className={`min-h-12 w-full rounded-lg border bg-white py-2.5 pl-10 pr-3.5 text-base text-stone-900 focus:outline-2 focus:outline-offset-0 focus:outline-forest disabled:opacity-60 ${
                  profileErrors.name ? "border-crimson" : "border-stone-300"
                }`}
              />
            </div>
            {profileErrors.name && (
              <p
                role="alert"
                className="mt-1 text-sm font-medium text-crimson"
              >
                {pt.errors[profileErrors.name]}
              </p>
            )}
          </div>

          {/* Read-only masked phone */}
          <div>
            <label
              htmlFor="profilePhone"
              className="block text-sm font-semibold text-stone-800"
            >
              {pt.phoneLabel}
            </label>
            <input
              id="profilePhone"
              type="text"
              value={initialProfile.maskedPhone}
              readOnly
              className="mt-1.5 min-h-12 w-full cursor-not-allowed rounded-lg border border-stone-200 bg-stone-100 px-3.5 text-base text-stone-600"
            />
            <p className="mt-1 text-xs text-stone-500">{pt.phoneReadOnly}</p>
          </div>

          {/* Read-only province */}
          <div>
            <label
              htmlFor="profileProvince"
              className="block text-sm font-semibold text-stone-800"
            >
              {pt.provinceLabel}
            </label>
            <input
              id="profileProvince"
              type="text"
              value={provinceLabel}
              readOnly
              className="mt-1.5 min-h-12 w-full cursor-not-allowed rounded-lg border border-stone-200 bg-stone-100 px-3.5 text-base text-stone-600"
            />
            <p className="mt-1 text-xs text-stone-500">{pt.provinceReadOnly}</p>
          </div>

          {/* Editable district */}
          <div>
            <label
              htmlFor="profileDistrict"
              className="block text-sm font-semibold text-stone-800"
            >
              {pt.districtLabel} <span className="text-crimson">*</span>
            </label>
            <select
              id="profileDistrict"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              disabled={savingProfile}
              aria-invalid={Boolean(profileErrors.district)}
              className={`mt-1.5 min-h-12 w-full rounded-lg border bg-white px-3.5 text-base text-stone-900 focus:outline-2 focus:outline-offset-0 focus:outline-forest disabled:opacity-60 ${
                profileErrors.district ? "border-crimson" : "border-stone-300"
              }`}
            >
              {availableDistricts.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            {profileErrors.district && (
              <p
                role="alert"
                className="mt-1 text-sm font-medium text-crimson"
              >
                {pt.errors[profileErrors.district]}
              </p>
            )}
          </div>

          {/* Editable palika */}
          <div>
            <label
              htmlFor="profilePalika"
              className="block text-sm font-semibold text-stone-800"
            >
              {pt.palikaLabel}
            </label>
            <div className="relative mt-1.5">
              <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                id="profilePalika"
                type="text"
                value={palika}
                onChange={(e) => setPalika(e.target.value)}
                placeholder={pt.palikaPlaceholder}
                maxLength={80}
                disabled={savingProfile}
                aria-invalid={Boolean(profileErrors.palika)}
                className={`min-h-12 w-full rounded-lg border bg-white py-2.5 pl-10 pr-3.5 text-base text-stone-900 placeholder:text-stone-400 focus:outline-2 focus:outline-offset-0 focus:outline-forest disabled:opacity-60 ${
                  profileErrors.palika ? "border-crimson" : "border-stone-300"
                }`}
              />
            </div>
            {profileErrors.palika && (
              <p
                role="alert"
                className="mt-1 text-sm font-medium text-crimson"
              >
                {pt.errors[profileErrors.palika]}
              </p>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={savingProfile}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-forest px-6 text-sm font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:opacity-70"
        >
          {savingProfile && (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
          )}
          <span>{savingProfile ? pt.savingBtn : pt.saveBtn}</span>
        </button>
      </form>

      {/* Change password form */}
      <form
        onSubmit={handlePasswordSubmit}
        noValidate
        className="space-y-5 rounded-2xl border border-forest/15 bg-white p-5 shadow-xs sm:p-6"
      >
        <h2 className="border-b border-stone-200 pb-3 text-lg font-bold text-stone-900">
          {pt.passwordTitle}
        </h2>

        <div aria-live="polite">
          {passwordStatus && (
            <p
              role="status"
              className="flex items-center gap-2 rounded-lg border border-forest/30 bg-mint-soft px-4 py-3 text-sm font-semibold text-forest"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{passwordStatus}</span>
            </p>
          )}
          {passwordError && (
            <p
              role="alert"
              className="rounded-lg border-l-4 border-l-crimson bg-red-50 px-4 py-3 text-sm font-semibold text-crimson"
            >
              {pt.errors[passwordError]}
            </p>
          )}
        </div>

        <div className="space-y-4">
          <PasswordField
            id="currentPassword"
            label={pt.currentPasswordLabel}
            value={currentPassword}
            placeholder={pt.currentPasswordPlaceholder}
            autoComplete="current-password"
            error={
              passwordErrors.currentPassword
                ? pt.errors[passwordErrors.currentPassword]
                : undefined
            }
            showLabel={rf.showPassword}
            hideLabel={rf.hidePassword}
            onChange={setCurrentPassword}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <PasswordField
              id="newPassword"
              label={pt.newPasswordLabel}
              value={newPassword}
              placeholder={pt.newPasswordPlaceholder}
              autoComplete="new-password"
              error={
                passwordErrors.newPassword
                  ? pt.errors[passwordErrors.newPassword]
                  : undefined
              }
              showLabel={rf.showPassword}
              hideLabel={rf.hidePassword}
              onChange={setNewPassword}
            />
            <PasswordField
              id="confirmNewPassword"
              label={pt.confirmPasswordLabel}
              value={confirmPassword}
              placeholder={pt.confirmPasswordPlaceholder}
              autoComplete="new-password"
              error={
                passwordErrors.confirmPassword
                  ? pt.errors[passwordErrors.confirmPassword]
                  : undefined
              }
              showLabel={rf.showPassword}
              hideLabel={rf.hidePassword}
              onChange={setConfirmPassword}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={changingPassword}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-forest px-6 text-sm font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:opacity-70"
        >
          {changingPassword && (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
          )}
          <span>
            {changingPassword ? pt.changingPasswordBtn : pt.changePasswordBtn}
          </span>
        </button>
      </form>

      {/* Logout section */}
      <div className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <h2 className="text-base font-bold text-stone-900">
            {pt.logoutTitle}
          </h2>
          <p className="mt-1 text-sm text-stone-600">{pt.logoutDesc}</p>
        </div>
        <LogoutButton />
      </div>
    </div>
  );
}
