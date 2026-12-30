"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BookOpen,
  ClipboardList,
  Ellipsis,
  History,
  House,
  KeyRound,
  ListChecks,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import { LanguageToggle } from "@/components/LanguageToggle";
import { LogoutButton } from "@/components/LogoutButton";

type ExpertNavItem = "overview" | "queue" | "myCases" | "history" | "reference" | "password";

const primaryItems: Array<{
  id: ExpertNavItem;
  href: string;
  icon: typeof House;
  labelKey: "overview" | "queueTitle" | "myCases" | "historyTitle";
}> = [
  { id: "overview", href: "/expert", icon: House, labelKey: "overview" },
  { id: "queue", href: "/expert/queue", icon: ListChecks, labelKey: "queueTitle" },
  { id: "myCases", href: "/expert/my-cases", icon: ClipboardList, labelKey: "myCases" },
  { id: "history", href: "/expert/history", icon: History, labelKey: "historyTitle" },
];

export function ExpertFrame({
  name,
  pendingCount,
  children,
}: {
  name: string;
  pendingCount: number | null;
  children: React.ReactNode;
}) {
  const { t } = useLanguage();
  const text = t.expertReview;
  const dashboardText = t.expertDashboard;
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const activeItem: ExpertNavItem =
    pathname === "/expert"
      ? "overview"
      : pathname.startsWith("/expert/queue")
        ? "queue"
        : pathname.startsWith("/expert/my-cases")
          ? "myCases"
          : pathname.startsWith("/expert/history")
            ? "history"
            : pathname.startsWith("/expert/reference")
              ? "reference"
              : pathname.startsWith("/expert/password")
                ? "password"
                : "queue";

  function navLink(
    item: (typeof primaryItems)[number],
    mobile = false
  ) {
    const Icon = item.icon;
    const label =
      item.labelKey === "overview"
        ? dashboardText.overview
        : item.labelKey === "myCases"
          ? dashboardText.myCases
          : text[item.labelKey];
    const active = activeItem === item.id;
    return (
      <Link
        key={item.id}
        href={item.href}
        aria-current={active ? "page" : undefined}
        onClick={() => setMoreOpen(false)}
        className={`relative flex min-h-12 items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
          active
            ? "bg-forest text-white"
            : "text-stone-700 hover:bg-mint-soft"
        } ${mobile ? "min-w-0 flex-1 flex-col justify-center gap-0 px-1 text-[11px]" : ""}`}
      >
        <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
        <span className="truncate">{label}</span>
        {item.id === "queue" && pendingCount !== null && pendingCount > 0 && (
          <span
            aria-label={`${pendingCount} ${dashboardText.pendingCases}`}
            className={`rounded-full px-2 py-0.5 text-xs font-bold ${
              active ? "bg-white text-forest" : "bg-amber-100 text-amber-950"
            } ${mobile ? "absolute right-1 top-0.5 px-1.5" : "ml-auto"}`}
          >
            {pendingCount}
          </span>
        )}
      </Link>
    );
  }

  const moreItems: Array<{
    id: "reference" | "password";
    href: string;
    icon: typeof BookOpen;
    label: string;
  }> = [
    {
      id: "reference",
      href: "/expert/reference",
      icon: BookOpen,
      label: dashboardText.reference,
    },
    {
      id: "password",
      href: "/expert/password",
      icon: KeyRound,
      label: dashboardText.changePassword,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-mint-soft/45">
      <header className="sticky top-0 z-40 border-b border-stone-200 bg-white">
        <div className="mx-auto flex min-h-16 max-w-[90rem] items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <Link
            href="/expert"
            className="flex min-h-12 min-w-0 items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest sm:gap-3"
          >
            <Image
              src="/logo.png"
              alt={t.brand.logoAlt}
              width={42}
              height={42}
              className="h-10 w-10 shrink-0 rounded-full object-contain"
              priority
            />
            <span className="truncate text-base font-bold tracking-tight text-forest sm:text-xl">
              {t.brand.name}
            </span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden max-w-40 truncate text-sm font-medium text-stone-700 sm:inline">
              {name}
            </span>
            <span className="hidden rounded-full bg-mint px-3 py-2 text-xs font-semibold text-forest sm:inline-flex sm:text-sm">
              {dashboardText.role}
            </span>
            <LanguageToggle />
            <LogoutButton redirectTo="/expert/login" />
          </div>
        </div>
        <div className="mx-auto flex max-w-[90rem] items-center gap-2 px-4 pb-2 sm:px-6 sm:hidden">
          <span className="max-w-[60%] truncate text-sm font-medium text-stone-700">
            {name}
          </span>
          <span className="rounded-full bg-mint px-2.5 py-1 text-xs font-semibold text-forest">
            {dashboardText.role}
          </span>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[90rem] flex-1 gap-6 px-4 sm:px-6">
        <aside className="hidden w-60 shrink-0 py-6 lg:block">
          <nav aria-label={dashboardText.overview} className="sticky top-24 space-y-2">
            {primaryItems.map((item) => navLink(item))}
            <div className="my-4 border-t border-stone-200" />
            {moreItems.map((item) => {
              const Icon = item.icon;
              const active = activeItem === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-12 items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
                    active ? "bg-forest text-white" : "text-stone-700 hover:bg-mint-soft"
                  }`}
                >
                  <Icon aria-hidden="true" className="h-5 w-5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 py-5 pb-28 sm:py-8 sm:pb-32 lg:pb-10">
          {children}
        </main>
      </div>

      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto flex max-w-[90rem] flex-col gap-3 px-4 py-4 text-sm sm:px-6 lg:pl-[18.5rem]">
          <Link
            href="/expert"
            className="inline-flex min-h-11 w-fit items-center font-semibold text-forest underline-offset-4 hover:underline"
          >
            {dashboardText.dashboard}
          </Link>
          <p className="max-w-4xl leading-relaxed text-stone-600">
            {text.fixedDisclaimer}
          </p>
        </div>
      </footer>

      <nav
        aria-label={dashboardText.overview}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white px-2 pt-2 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] shadow-[0_-6px_18px_rgba(0,0,0,0.08)] lg:hidden"
      >
        {moreOpen && (
          <div
            role="menu"
            className="absolute right-3 bottom-full mb-2 w-56 rounded-2xl border border-stone-200 bg-white p-2 shadow-xl"
          >
            {moreItems.map((item) => {
              const Icon = item.icon;
              const active = activeItem === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  role="menuitem"
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMoreOpen(false)}
                  className={`flex min-h-12 items-center gap-3 rounded-xl px-3 font-semibold ${
                    active ? "bg-forest text-white" : "text-stone-700 hover:bg-mint-soft"
                  }`}
                >
                  <Icon aria-hidden="true" className="h-5 w-5" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        )}
        <div className="mx-auto flex max-w-xl items-stretch gap-1">
          {primaryItems.map((item) => navLink(item, true))}
          <button
            type="button"
            aria-expanded={moreOpen}
            aria-haspopup="menu"
            onClick={() => setMoreOpen((open) => !open)}
            className={`relative flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-0 rounded-xl px-1 text-[11px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
              activeItem === "reference" || activeItem === "password"
                ? "bg-forest text-white"
                : "text-stone-700 hover:bg-mint-soft"
            }`}
          >
            <Ellipsis aria-hidden="true" className="h-5 w-5" />
            <span>{dashboardText.more}</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
