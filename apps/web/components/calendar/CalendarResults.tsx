"use client";

import Link from "next/link";
import {
  AlertOctagon,
  ArrowRight,
  Calendar,
  Camera,
  CheckSquare,
  CloudSnow,
  Sprout,
  Wheat,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import {
  BS_MONTH_BY_ID,
  type BsMonthId,
  type CalendarZoneId,
  FARMING_CALENDAR,
  MONTH_TO_PERIOD,
  PERIOD_BY_ID,
  ZONE_BY_ID,
} from "@/lib/farming-calendar";

interface CalendarResultsProps {
  district: string;
  zone: CalendarZoneId | null;
  month: BsMonthId;
  onNextPeriod: () => void;
}

function BulletCard({
  title,
  items,
  icon,
  tone,
}: {
  title: string;
  items: readonly string[];
  icon: React.ReactNode;
  tone: "plant" | "harvest" | "avoid" | "dormant";
}) {
  const cardTone =
    tone === "avoid"
      ? "border-stone-200 border-l-4 border-l-crimson bg-white"
      : tone === "plant"
        ? "border-forest/20 bg-white"
        : "border-stone-200 bg-white";

  const bulletColor = tone === "avoid" ? "bg-crimson" : "bg-forest";

  return (
    <article className={`rounded-2xl border p-5 shadow-xs ${cardTone}`}>
      <div className="flex items-center gap-2.5">
        {icon}
        <h3 className="text-base font-bold text-stone-900">{title}</h3>
      </div>
      <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-stone-800 sm:text-base">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className={`mt-2 h-2 w-2 shrink-0 rounded-full ${bulletColor}`}
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}

// Displays seasonal guidance cards (or dormant layout for Himal Mangsir-Falgun) for the selected location and month.
export function CalendarResults({
  district,
  zone,
  month,
  onNextPeriod,
}: CalendarResultsProps) {
  const { lang, t } = useLanguage();
  const ct = t.dashboard.calendar;

  if (!district) {
    return (
      <div
        aria-live="polite"
        className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center"
      >
        <Calendar className="mx-auto h-8 w-8 text-forest/70" />
        <h2 className="mt-3 text-lg font-bold text-stone-900">
          {ct.emptyLocationTitle}
        </h2>
        <p className="mt-1 text-sm text-stone-600">{ct.emptyLocationDesc}</p>
      </div>
    );
  }

  if (!zone) {
    return (
      <div
        aria-live="polite"
        className="rounded-2xl border border-dashed border-crimson/40 bg-white p-8 text-center"
      >
        <Calendar className="mx-auto h-8 w-8 text-crimson" />
        <h2 className="mt-3 text-lg font-bold text-stone-900">
          {ct.emptyZoneTitle}
        </h2>
        <p className="mt-1 text-sm text-stone-600">{ct.emptyZoneDesc}</p>
      </div>
    );
  }

  const periodId = MONTH_TO_PERIOD[month];
  const periodMeta = PERIOD_BY_ID[periodId];
  const zoneMeta = ZONE_BY_ID[zone];
  const monthMeta = BS_MONTH_BY_ID[month];
  const entry = FARMING_CALENDAR[zone][periodId];

  const zoneHeadingLabel =
    lang === "ne" ? zoneMeta.labelNe : `${zoneMeta.labelEn} (${zoneMeta.labelNe})`;
  const monthHeadingLabel =
    lang === "ne" ? monthMeta.labelNe : monthMeta.labelEn;
  const periodLabel = lang === "ne" ? periodMeta.labelNe : periodMeta.labelEn;

  const isDormant = Boolean(entry.dormantStatus);

  const visibleNormalCards = [
    entry.plant && entry.plant.length > 0
      ? {
          key: "plant",
          title: ct.plantTitle,
          items: entry.plant,
          tone: "plant" as const,
          icon: <Sprout className="h-5 w-5 shrink-0 text-forest" />,
        }
      : null,
    entry.harvest && entry.harvest.length > 0
      ? {
          key: "harvest",
          title: ct.harvestTitle,
          items: entry.harvest,
          tone: "harvest" as const,
          icon: <Wheat className="h-5 w-5 shrink-0 text-forest" />,
        }
      : null,
    entry.avoid && entry.avoid.length > 0
      ? {
          key: "avoid",
          title: ct.avoidTitle,
          items: entry.avoid,
          tone: "avoid" as const,
          icon: <AlertOctagon className="h-5 w-5 shrink-0 text-crimson" />,
        }
      : null,
  ].filter((card): card is NonNullable<typeof card> => card !== null);

  return (
    <section aria-live="polite" className="space-y-5">
      {/* Result heading + period summary + Next period button */}
      <div className="flex flex-col gap-4 rounded-2xl border border-forest/15 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="space-y-1.5">
          <h2 className="text-xl font-bold text-stone-900 sm:text-2xl">
            {district} · {zoneHeadingLabel} · {monthHeadingLabel}
          </h2>
          <p className="text-sm font-semibold text-forest">
            {ct.coversLabel}{" "}
            <span className="inline-block rounded-full bg-mint px-2.5 py-0.5 text-xs font-bold text-forest">
              {periodLabel}
            </span>
          </p>
          <p className="text-xs text-stone-500">{periodMeta.seasonHeadingNe}</p>
        </div>

        <button
          type="button"
          onClick={onNextPeriod}
          className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl border border-forest bg-mint-soft px-4 py-2.5 text-sm font-bold text-forest transition-colors hover:bg-mint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
        >
          <span>{ct.nextPeriodBtn}</span>
          <ArrowRight className="h-4 w-4 shrink-0" />
        </button>
      </div>

      {/* Special dormant layout for Himal Mangsir-Falgun */}
      {isDormant ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-stone-300 bg-stone-100 p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <CloudSnow className="h-5 w-5 shrink-0 text-stone-700" />
              <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-stone-700">
                {ct.dormantBadge}
              </span>
            </div>
            <h3 className="mt-3 text-base font-bold text-stone-900">
              {ct.dormantStatusTitle}
            </h3>
            <p className="mt-1.5 text-base leading-relaxed text-stone-800">
              {entry.dormantStatus}
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {entry.thingsToDo && entry.thingsToDo.length > 0 && (
              <BulletCard
                title={ct.thingsToDoTitle}
                items={entry.thingsToDo}
                tone="dormant"
                icon={<CheckSquare className="h-5 w-5 shrink-0 text-forest" />}
              />
            )}
            {entry.avoid && entry.avoid.length > 0 && (
              <BulletCard
                title={ct.avoidTitle}
                items={entry.avoid}
                tone="avoid"
                icon={<AlertOctagon className="h-5 w-5 shrink-0 text-crimson" />}
              />
            )}
          </div>
        </div>
      ) : (
        <div
          className={`grid gap-4 ${
            visibleNormalCards.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"
          }`}
        >
          {visibleNormalCards.map((card) => (
            <BulletCard
              key={card.key}
              title={card.title}
              items={card.items}
              tone={card.tone}
              icon={card.icon}
            />
          ))}
        </div>
      )}

      {/* Link to leaf scan */}
      <div>
        <Link
          href="/scan"
          className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-forest/25 bg-white px-4 py-2.5 text-sm font-semibold text-forest transition-colors hover:border-forest hover:bg-mint-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
        >
          <Camera className="h-4 w-4 shrink-0" />
          <span>{ct.scanLink}</span>
          <ArrowRight className="h-4 w-4 shrink-0" />
        </Link>
      </div>
    </section>
  );
}
