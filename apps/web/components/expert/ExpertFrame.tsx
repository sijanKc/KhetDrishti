"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { LanguageToggle } from "@/components/LanguageToggle";
import { LogoutButton } from "@/components/LogoutButton";
import { Footer } from "@/components/Footer";

export function ExpertFrame({
  name,
  children,
}: {
  name: string;
  children: React.ReactNode;
}) {
  const { t } = useLanguage();
  const text = t.expertReview;

  return (
    <div className="flex min-h-screen flex-col bg-mint-soft/45">
      <header className="sticky top-0 z-40 border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            href="/expert"
            className="flex min-h-12 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            <Image
              src="/logo.png"
              alt={t.brand.logoAlt}
              width={42}
              height={42}
              className="h-10 w-10 rounded-full object-contain"
              priority
            />
            <span className="text-lg font-bold tracking-tight text-forest sm:text-xl">
              {t.brand.name}
            </span>
          </Link>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <span className="max-w-32 truncate text-sm font-medium text-stone-700 sm:max-w-none">
              {name}
            </span>
            <span className="rounded-full bg-mint px-3 py-2 text-xs font-semibold text-forest sm:text-sm">
              {t.expertDashboard.role}
            </span>
            <LanguageToggle />
            <LogoutButton redirectTo="/expert/login" />
          </div>
        </div>
        <nav
          aria-label={text.caseTitle}
          className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 pb-3 sm:px-6"
        >
          <Link
            href="/expert/queue"
            className="inline-flex min-h-11 shrink-0 items-center rounded-lg px-3 font-semibold text-forest hover:bg-mint-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            {text.queueTitle}
          </Link>
          <Link
            href="/expert/history"
            className="inline-flex min-h-11 shrink-0 items-center rounded-lg px-3 font-semibold text-forest hover:bg-mint-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            {text.historyTitle}
          </Link>
          <Link
            href="/expert/password"
            className="inline-flex min-h-11 shrink-0 items-center rounded-lg px-3 font-semibold text-forest hover:bg-mint-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            {t.expertDashboard.changePassword}
          </Link>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
      <Footer dashboardHref="/expert" />
    </div>
  );
}
