"use client";

import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calculator,
  Calendar,
  Camera,
  History,
  Home,
  MessageSquareText,
  Sprout,
  User,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { LanguageToggle } from "@/components/LanguageToggle";
import { LogoutButton } from "@/components/LogoutButton";

interface NavItem {
  href: string;
  labelKey:
    | "home"
    | "scan"
    | "history"
    | "expertReplies"
    | "farm"
    | "calendar"
    | "fertilizer"
    | "profile";
  icon: typeof Home;
  mobile: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", labelKey: "home", icon: Home, mobile: true },
  { href: "/scan", labelKey: "scan", icon: Camera, mobile: true },
  { href: "/dashboard/history", labelKey: "history", icon: History, mobile: true },
  { href: "/dashboard/expert-replies", labelKey: "expertReplies", icon: MessageSquareText, mobile: false },
  { href: "/dashboard/farm", labelKey: "farm", icon: Sprout, mobile: false },
  { href: "/dashboard/calendar", labelKey: "calendar", icon: Calendar, mobile: false },
  { href: "/dashboard/fertilizer", labelKey: "fertilizer", icon: Calculator, mobile: false },
  { href: "/dashboard/profile", labelKey: "profile", icon: User, mobile: true },
];

function isNavActive(pathname: string, href: string): boolean {
  if (href === "/dashboard") {
    return pathname === "/dashboard";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function DesktopSidebarLinks({ pathname }: { pathname: string }) {
  const { t } = useLanguage();
  const navLabels = t.dashboard.nav;

  return (
    <nav className="sticky top-24 space-y-1.5">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = isNavActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-12 items-center gap-3 rounded-xl px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
              active
                ? "bg-mint text-forest"
                : "text-stone-700 hover:bg-mint-soft hover:text-forest"
            }`}
          >
            <Icon className="h-5 w-5 shrink-0" />
            <span>{navLabels[item.labelKey]}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function ActiveDesktopSidebar() {
  const pathname = usePathname();
  return <DesktopSidebarLinks pathname={pathname} />;
}

function MobileBottomLinks({ pathname }: { pathname: string }) {
  const { t } = useLanguage();
  const navLabels = t.dashboard.nav;
  const mobileItems = NAV_ITEMS.filter((item) => item.mobile);

  return (
    <div className="grid grid-cols-4">
      {mobileItems.map((item) => {
        const Icon = item.icon;
        const active = isNavActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-16 flex-col items-center justify-center gap-1 px-2 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-forest ${
              active
                ? "border-t-2 border-t-forest bg-mint-soft text-forest"
                : "border-t-2 border-t-transparent text-stone-600 hover:text-forest"
            }`}
          >
            <Icon className="h-5 w-5 shrink-0" />
            <span className="truncate">{navLabels[item.labelKey]}</span>
          </Link>
        );
      })}
    </div>
  );
}

function ActiveMobileBottomNav() {
  const pathname = usePathname();
  return <MobileBottomLinks pathname={pathname} />;
}

export function DashboardFrame({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage();
  const navLabels = t.dashboard.nav;

  return (
    <div className="flex min-h-screen flex-col bg-mint-soft/45">
      {/* Existing sticky header style with logo, language toggle, and logout */}
      <header className="sticky top-0 z-50 border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            href="/dashboard"
            className="flex min-h-12 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            <Image
              src="/logo.png"
              alt={t.brand.logoAlt}
              width={40}
              height={40}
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

      <div className="mx-auto flex w-full max-w-7xl flex-1">
        {/* Desktop left sidebar (md and up) */}
        <aside
          aria-label={navLabels.label}
          className="hidden w-60 shrink-0 border-r border-stone-200 bg-white p-4 md:block"
        >
          <Suspense fallback={<DesktopSidebarLinks pathname="" />}>
            <ActiveDesktopSidebar />
          </Suspense>
        </aside>

        {/* Main page area with extra bottom padding for the mobile bottom nav */}
        <main className="min-w-0 flex-1 pb-24 md:pb-10">{children}</main>
      </div>

      {/* Fixed mobile bottom navigation (4 items) */}
      <nav
        aria-label={navLabels.label}
        className="fixed inset-x-0 bottom-0 z-50 border-t border-stone-200 bg-white md:hidden"
      >
        <Suspense fallback={<MobileBottomLinks pathname="" />}>
          <ActiveMobileBottomNav />
        </Suspense>
      </nav>
    </div>
  );
}
