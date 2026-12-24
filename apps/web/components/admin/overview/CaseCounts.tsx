"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";

export function CaseCounts({
  pending,
  answered,
}: {
  pending: number | null;
  answered: number | null;
}) {
  const { t } = useLanguage();
  const cards = [
    { label: t.admin.overview.cards.pendingCases, value: pending },
    { label: t.admin.overview.cards.answeredCases, value: answered },
  ];

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight text-stone-900">
        {t.admin.overview.cards.casesTitle}
      </h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs"
          >
            <p className="text-sm font-medium text-stone-600">{card.label}</p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-[#14532D]">
              {card.value ?? t.admin.overview.notAvailable}
            </p>
          </div>
        ))}
      </div>
      <Link
        href="/admin"
        className="inline-flex min-h-12 items-center font-semibold text-forest underline underline-offset-4"
      >
        {t.admin.overview.title}
      </Link>
    </section>
  );
}
