"use client";

import Image from "next/image";
import Link from "next/link";
import { Clock } from "lucide-react";
import { Footer } from "@/components/Footer";
import { useLanguage } from "@/components/LanguageProvider";
import { LanguageToggle } from "@/components/LanguageToggle";
import { LogoutButton } from "@/components/LogoutButton";
import { getHomeForRole, type UserRole } from "@/lib/roles";

interface DashboardShellProps {
  name: string;
  role: UserRole;
}

export function DashboardShell({ name, role }: DashboardShellProps) {
  const { t } = useLanguage();
  const dt = t.dashboard;
  const roleLabel = dt.roles[role];
  const homeHref = getHomeForRole(role);

  return (
    <div className="flex min-h-screen flex-col bg-mint-soft/45">
      {/* Header matching the existing sticky KhetDrishti bar */}
      <header className="sticky top-0 z-50 border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link
            href={homeHref}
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
            <span className="text-xl font-bold tracking-tight text-forest">
              {t.brand.name}
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageToggle />
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center px-4 py-12 sm:px-6">
        <div className="mx-auto w-full max-w-2xl rounded-2xl border border-forest/15 bg-white p-6 shadow-xs sm:p-10">
          <span className="inline-flex items-center rounded-full bg-mint px-3 py-1 text-xs font-bold uppercase tracking-wide text-forest">
            {roleLabel}
          </span>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            {dt.greetingPrefix}, {name}
          </h1>

          <div aria-hidden="true" className="mt-3 h-1 w-14 bg-crimson" />

          <div className="mt-6 flex items-center gap-3 rounded-xl border border-stone-200 bg-mint-soft/70 px-4 py-4 text-stone-800">
            <Clock className="h-5 w-5 shrink-0 text-forest" />
            <p className="text-base font-semibold">{dt.comingSoon}</p>
          </div>
        </div>
      </main>

      <Footer dashboardHref={homeHref} />
    </div>
  );
}

export function DashboardLoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-mint-soft/45 px-4">
      <div className="rounded-xl border border-forest/15 bg-white px-6 py-4 text-sm font-medium text-stone-600 shadow-xs">
        Loading…
      </div>
    </div>
  );
}
