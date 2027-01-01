"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  ClipboardList,
  FlaskConical,
  KeyRound,
  LayoutDashboard,
  Menu,
  ShieldCheck,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { LogoutButton } from "@/components/LogoutButton";

interface AdminShellProps {
  children: ReactNode;
  pendingResetCount?: number | null;
}

export function AdminShell({
  children,
  pendingResetCount = null,
}: AdminShellProps) {
  const pathname = usePathname();
  const { t } = useLanguage();
  const at = t.admin;
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems: Array<{
    href: string;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number | null;
  }> = [
    { href: "/admin", label: at.nav.overview, icon: LayoutDashboard },
    { href: "/admin/farmers", label: at.nav.farmers, icon: Users },
    { href: "/admin/experts", label: at.nav.experts, icon: UserCog },
    {
      href: "/admin/reset-requests",
      label: at.nav.resetRequests,
      icon: KeyRound,
      badge: pendingResetCount,
    },
    { href: "/admin/knowledge-base", label: at.nav.knowledgeBase, icon: BookOpen },
    { href: "/admin/norms", label: at.nav.fertilizerNorms, icon: FlaskConical },
    { href: "/admin/notices", label: at.nav.notices, icon: Bell },
    { href: "/admin/statistics", label: at.nav.statistics, icon: BarChart3 },
    { href: "/admin/audit-log", label: at.nav.auditLog, icon: ClipboardList },
    { href: "/admin/system", label: at.nav.system, icon: Activity },
    { href: "/admin/account", label: at.nav.account, icon: ShieldCheck },
  ];

  function renderNavLinks(onNavigate?: () => void) {
    return (
      <nav aria-label="Admin navigation" className="space-y-1">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href === "/admin/farmers" &&
              pathname.startsWith("/admin/farmers/")) ||
            (item.href === "/admin/experts" &&
              pathname.startsWith("/admin/experts/"));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={isActive ? "page" : undefined}
              className={`flex min-h-11 items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] ${
                isActive
                  ? "bg-[#14532D] text-white"
                  : "text-stone-700 hover:bg-stone-100 hover:text-stone-900"
              }`}
            >
              <span className="flex min-w-0 items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.badge === "number" && item.badge > 0 && (
                <span
                  aria-label={`${item.badge} pending`}
                  className={`inline-flex min-w-6 items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-bold ${
                    isActive
                      ? "bg-white text-[#14532D]"
                      : "bg-amber-100 text-amber-900"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <div className="flex min-h-screen bg-stone-50">
      {/* Desktop left sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-stone-200 bg-white lg:flex">
        <div className="flex items-center gap-3 border-b border-stone-200 px-5 py-4">
          <Image
            src="/logo.png"
            alt={t.brand.logoAlt}
            width={36}
            height={36}
            className="h-9 w-9 rounded-full object-contain"
            priority
          />
          <span className="text-base font-bold tracking-tight text-[#14532D]">
            {at.brandTitle}
          </span>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-4">
          {renderNavLinks()}
        </div>
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-stone-900/40"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <Image
                  src="/logo.png"
                  alt={t.brand.logoAlt}
                  width={32}
                  height={32}
                  className="h-8 w-8 rounded-full object-contain"
                />
                <span className="text-base font-bold text-[#14532D]">
                  {at.brandTitle}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="flex min-h-10 min-w-10 items-center justify-center rounded-lg text-stone-600 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-4">
              {renderNavLinks(() => setDrawerOpen(false))}
            </div>
          </aside>
        </div>
      )}

      {/* Main content area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-stone-200 bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-[#14532D] lg:hidden">
              {at.brandTitle}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-sm font-medium text-stone-600 sm:inline">
              {at.signedInAs}
            </span>
            <LogoutButton redirectTo="/admin/login" />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
