"use client";

import { useLanguage } from "@/components/LanguageProvider";
import {
  BS_MONTHS,
  type BsMonthId,
  type CalendarZoneId,
  ZONES,
} from "@/lib/farming-calendar";
import { PROVINCES } from "@/lib/nepal-locations";

interface CalendarSelectorsProps {
  province: string;
  district: string;
  selectedZone: CalendarZoneId | null;
  isMultiZone: boolean;
  showHeightOverride: boolean;
  selectedMonth: BsMonthId;
  onProvinceChange: (province: string) => void;
  onDistrictChange: (district: string) => void;
  onZoneChange: (zone: CalendarZoneId) => void;
  onToggleHeightOverride: () => void;
  onMonthChange: (month: BsMonthId) => void;
}

const PROVINCE_KEYS = Object.keys(PROVINCES);

// Ordered selectors: Province -> District -> Altitude Zone -> BS Month chips.
export function CalendarSelectors({
  province,
  district,
  selectedZone,
  isMultiZone,
  showHeightOverride,
  selectedMonth,
  onProvinceChange,
  onDistrictChange,
  onZoneChange,
  onToggleHeightOverride,
  onMonthChange,
}: CalendarSelectorsProps) {
  const { lang, t } = useLanguage();
  const ct = t.dashboard.calendar;
  const provinceLabels = t.registerForm.provinces;
  const availableDistricts = province ? (PROVINCES[province] ?? []) : [];

  const selectedZoneMeta = selectedZone
    ? ZONES.find((z) => z.id === selectedZone) ?? null
    : null;

  return (
    <section
      aria-label={ct.title}
      className="space-y-6 rounded-2xl border border-forest/15 bg-white p-5 shadow-xs sm:p-6"
    >
      {/* 1. Province and 2. District */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="calendar-province"
            className="block text-sm font-semibold text-stone-800"
          >
            {ct.provinceLabel}
          </label>
          <select
            id="calendar-province"
            value={province}
            onChange={(e) => onProvinceChange(e.target.value)}
            className="mt-1.5 min-h-12 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-base text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            <option value="">{ct.provincePlaceholder}</option>
            {PROVINCE_KEYS.map((key) => (
              <option key={key} value={key}>
                {provinceLabels[key as keyof typeof provinceLabels] ?? key}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="calendar-district"
            className="block text-sm font-semibold text-stone-800"
          >
            {ct.districtLabel}
          </label>
          <select
            id="calendar-district"
            value={district}
            onChange={(e) => onDistrictChange(e.target.value)}
            disabled={!province}
            className="mt-1.5 min-h-12 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-base text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:bg-stone-100 disabled:text-stone-500"
          >
            <option value="">
              {province ? ct.districtPlaceholder : ct.districtDisabledHint}
            </option>
            {availableDistricts.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 3. Zone selector (auto-filled for single-zone districts, required for multi-zone) */}
      <div className="space-y-3 border-t border-stone-200 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-stone-800">
            {ct.zoneLabel}
          </span>

          {district && !isMultiZone && (
            <button
              type="button"
              onClick={onToggleHeightOverride}
              className="inline-flex min-h-12 items-center rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm font-semibold text-forest transition-colors hover:bg-mint-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              {showHeightOverride ? ct.hideHeightBtn : ct.changeHeightBtn}
            </button>
          )}
        </div>

        {!district ? (
          <p className="rounded-lg border border-dashed border-stone-300 bg-stone-50 px-4 py-3 text-sm text-stone-500">
            {ct.zoneDisabledHint}
          </p>
        ) : (
          <div className="space-y-3">
            {isMultiZone && (
              <p className="rounded-lg border-l-4 border-l-crimson bg-mint-soft/70 px-4 py-3 text-sm leading-relaxed text-stone-800">
                {ct.multiZoneHelper}
              </p>
            )}

            {!isMultiZone && !showHeightOverride && selectedZoneMeta && (
              <div className="flex min-h-12 items-center justify-between rounded-lg border border-forest/25 bg-mint-soft/70 px-4 py-2.5 text-sm font-semibold text-forest">
                <span>
                  {lang === "ne"
                    ? `${selectedZoneMeta.labelNe} (${selectedZoneMeta.altitudeNe})`
                    : `${selectedZoneMeta.labelEn} — ${selectedZoneMeta.labelNe} (${selectedZoneMeta.altitudeEn})`}
                </span>
              </div>
            )}

            {(isMultiZone || showHeightOverride) && (
              <div
                role="group"
                aria-label={ct.zoneLabel}
                className="grid gap-3 sm:grid-cols-3"
              >
                {ZONES.map((zone) => {
                  const selected = selectedZone === zone.id;
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => onZoneChange(zone.id)}
                      className={`flex min-h-12 flex-col items-start justify-center rounded-xl border px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
                        selected
                          ? "border-forest bg-mint text-forest"
                          : "border-stone-300 bg-white text-stone-800 hover:bg-mint-soft"
                      }`}
                    >
                      <span className="text-sm font-bold">
                        {lang === "ne"
                          ? zone.labelNe
                          : `${zone.labelEn} (${zone.labelNe})`}
                      </span>
                      <span className="mt-0.5 text-xs text-stone-600">
                        {lang === "ne" ? zone.altitudeNe : zone.altitudeEn}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 4. 12 BS month chips */}
      <div className="space-y-3 border-t border-stone-200 pt-5">
        <div>
          <span
            id="calendar-month-label"
            className="block text-sm font-semibold text-stone-800"
          >
            {ct.monthLabel}
          </span>
          <p className="mt-1 text-xs text-stone-500">{ct.monthApproxNote}</p>
        </div>

        <div
          role="group"
          aria-labelledby="calendar-month-label"
          className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-6"
        >
          {BS_MONTHS.map((month) => {
            const active = selectedMonth === month.id;
            return (
              <button
                key={month.id}
                type="button"
                aria-pressed={active}
                onClick={() => onMonthChange(month.id)}
                className={`flex min-h-12 flex-col items-center justify-center rounded-xl border px-3 py-2 text-center text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
                  active
                    ? "border-forest bg-forest text-white"
                    : "border-stone-300 bg-white text-stone-800 hover:bg-mint-soft hover:text-forest"
                }`}
              >
                <span>{lang === "ne" ? month.labelNe : month.labelEn}</span>
                {lang === "en" && (
                  <span
                    className={`text-[11px] font-normal ${
                      active ? "text-mint" : "text-stone-500"
                    }`}
                  >
                    {month.labelNe}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
