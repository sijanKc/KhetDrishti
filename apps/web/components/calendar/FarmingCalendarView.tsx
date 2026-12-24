"use client";

import { useState } from "react";
import { AlertTriangle, Info } from "lucide-react";
import { CalendarResults } from "@/components/calendar/CalendarResults";
import { CalendarSelectors } from "@/components/calendar/CalendarSelectors";
import { Disclaimer } from "@/components/Disclaimer";
import { useLanguage } from "@/components/LanguageProvider";
import {
  type BsMonthId,
  CALENDAR_VERIFIED,
  type CalendarZoneId,
  getDistrictZoneInfo,
  getNextPeriodId,
  MONTH_TO_PERIOD,
  PERIOD_BY_ID,
} from "@/lib/farming-calendar";

interface FarmingCalendarViewProps {
  initialProvince: string;
  initialDistrict: string;
  initialMonth: BsMonthId;
  profileLoadError?: boolean;
}

export function FarmingCalendarView({
  initialProvince,
  initialDistrict,
  initialMonth,
  profileLoadError = false,
}: FarmingCalendarViewProps) {
  const { lang, t } = useLanguage();
  const ct = t.dashboard.calendar;

  const initialZoneInfo = getDistrictZoneInfo(initialDistrict);

  const [province, setProvince] = useState(initialProvince);
  const [district, setDistrict] = useState(initialDistrict);
  const [zone, setZone] = useState<CalendarZoneId | null>(
    initialZoneInfo.defaultZone
  );
  const [isMultiZone, setIsMultiZone] = useState(initialZoneInfo.isMultiZone);
  const [showHeightOverride, setShowHeightOverride] = useState(false);
  const [month, setMonth] = useState<BsMonthId>(initialMonth);

  function handleProvinceChange(nextProvince: string) {
    setProvince(nextProvince);
    setDistrict("");
    setZone(null);
    setIsMultiZone(false);
    setShowHeightOverride(false);
  }

  function handleDistrictChange(nextDistrict: string) {
    setDistrict(nextDistrict);
    const info = getDistrictZoneInfo(nextDistrict);
    setIsMultiZone(info.isMultiZone);
    setZone(info.defaultZone);
    setShowHeightOverride(false);
  }

  function handleToggleHeightOverride() {
    setShowHeightOverride((prev) => {
      const next = !prev;
      if (!next && district) {
        const info = getDistrictZoneInfo(district);
        setZone(info.defaultZone);
      }
      return next;
    });
  }

  function handleNextPeriod() {
    const currentPeriod = MONTH_TO_PERIOD[month];
    const nextPeriod = getNextPeriodId(currentPeriod);
    setMonth(PERIOD_BY_ID[nextPeriod].firstMonth);
  }

  return (
    <div className="space-y-6">
      <div className="mx-auto max-w-5xl space-y-6 px-4 pt-6 sm:px-6 sm:pt-8">
        <header className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            {ct.title}
          </h1>
          <p className="text-sm leading-relaxed text-stone-600 sm:text-base">
            {ct.subtitle}
          </p>
        </header>

        {/* Visible draft warning banner while CALENDAR_VERIFIED is false */}
        {!CALENDAR_VERIFIED && (
          <div
            role="note"
            className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3.5 text-sm font-medium text-amber-950"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <span>{ct.draftBanner}</span>
          </div>
        )}

        {/* Friendly notice if saved profile location could not be loaded */}
        {profileLoadError && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-crimson/30 bg-red-50 px-4 py-3 text-sm font-medium text-crimson"
          >
            <Info className="mt-0.5 h-5 w-5 shrink-0" />
            <span>{ct.profileLoadError}</span>
          </div>
        )}

        {/* Small note when UI language is English */}
        {lang === "en" && ct.nepaliOnlyNote && (
          <p className="inline-flex items-center gap-2 rounded-lg bg-mint-soft px-3.5 py-2 text-xs font-semibold text-forest">
            <Info className="h-4 w-4 shrink-0" />
            <span>{ct.nepaliOnlyNote}</span>
          </p>
        )}

        <CalendarSelectors
          province={province}
          district={district}
          selectedZone={zone}
          isMultiZone={isMultiZone}
          showHeightOverride={showHeightOverride}
          selectedMonth={month}
          onProvinceChange={handleProvinceChange}
          onDistrictChange={handleDistrictChange}
          onZoneChange={setZone}
          onToggleHeightOverride={handleToggleHeightOverride}
          onMonthChange={setMonth}
        />

        <CalendarResults
          district={district}
          zone={zone}
          month={month}
          onNextPeriod={handleNextPeriod}
        />
      </div>

      <Disclaimer />
    </div>
  );
}
