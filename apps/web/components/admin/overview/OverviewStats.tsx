"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";

interface OverviewStatsProps {
  farmers: number;
  activeFarmers: number;
  experts: number;
  scans: number;
  plots: number;
  pendingCases: number | null;
  answeredCases: number | null;
}

export function OverviewStats(props: OverviewStatsProps) {
  const { t } = useLanguage();
  const cards = [
    {
      label: t.admin.overview.cards.farmers,
      value: props.farmers,
      href: "/admin/farmers",
    },
    {
      label: t.admin.overview.cards.activeFarmers,
      value: props.activeFarmers,
      href: "/admin/farmers",
    },
    {
      label: t.admin.overview.cards.experts,
      value: props.experts,
    },
    {
      label: t.admin.overview.cards.scans,
      value: props.scans,
    },
    {
      label: t.admin.overview.cards.plots,
      value: props.plots,
    },
    {
      label: t.admin.overview.cards.pendingCases,
      value: props.pendingCases,
      href: "/admin/cases",
    },
    {
      label: t.admin.overview.cards.answeredCases,
      value: props.answeredCases,
      href: "/admin/cases",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((card) => {
        const content = (
          <>
            <p className="text-sm font-medium text-stone-600">{card.label}</p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-[#14532D]">
              {card.value ?? t.admin.overview.notAvailable}
            </p>
          </>
        );
        const className =
          "rounded-xl border border-stone-200 bg-white p-5 shadow-xs";

        return card.href ? (
          <Link
            key={card.label}
            href={card.href}
            className={`${className} transition-colors hover:border-[#14532D]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]`}
          >
            {content}
          </Link>
        ) : (
          <div key={card.label} className={className}>
            {content}
          </div>
        );
      })}
    </div>
  );
}
