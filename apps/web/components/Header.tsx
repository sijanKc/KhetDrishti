"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { LanguageToggle } from "@/components/LanguageToggle";

interface HeaderProps {
  dashboardHref?: string | null;
}

// Sticky top bar with logo, navigation links, language toggle, auth links (or Dashboard), and mobile menu.
export function Header({ dashboardHref = null }: HeaderProps) {
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);

  const isLoggedIn = Boolean(dashboardHref);
  const logoHref = dashboardHref ?? "/";

  const navLinks = [
    { href: "/#how-it-works", label: t.nav.howItWorks },
    { href: "/#features", label: t.nav.features },
    { href: "/#crops", label: t.nav.crops },
    { href: "/#faq", label: t.nav.faq },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Brand logo and title */}
        <Link
          href={logoHref}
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

        {/* Desktop navigation links (shown for logged-out visitors only) */}
        {!isLoggedIn && (
          <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-stone-700 underline-offset-4 transition-colors hover:text-forest hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}

        {/* Desktop controls: language toggle + Dashboard (if logged in) or Login/Register */}
        <div className="hidden items-center gap-3 lg:flex">
          <LanguageToggle />
          {dashboardHref ? (
            <Link
              href={dashboardHref}
              className="inline-flex min-h-12 items-center justify-center rounded-lg bg-forest px-5 text-sm font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              {t.nav.dashboard}
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex min-h-12 items-center justify-center rounded-lg px-4 text-sm font-semibold text-forest transition-colors hover:bg-mint/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              >
                {t.nav.login}
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-12 items-center justify-center rounded-lg bg-forest px-5 text-sm font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              >
                {t.nav.register}
              </Link>
            </>
          )}
        </div>

        {/* Mobile controls: language toggle + Dashboard button or menu button */}
        <div className="flex items-center gap-2 lg:hidden">
          <LanguageToggle />
          {dashboardHref ? (
            <Link
              href={dashboardHref}
              className="inline-flex min-h-12 items-center justify-center rounded-lg bg-forest px-4 text-sm font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              {t.nav.dashboard}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? t.nav.closeMenu : t.nav.openMenu}
              className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-lg border border-stone-300 text-forest hover:bg-mint/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          )}
        </div>
      </div>

      {/* Simple mobile menu drawer (logged-out visitors only) */}
      {!isLoggedIn && menuOpen && (
        <div
          id="mobile-menu"
          className="border-t border-stone-200 bg-white px-4 pb-5 pt-3 lg:hidden"
        >
          <nav aria-label="Mobile" className="divide-y divide-stone-100">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-12 items-center px-1 text-base font-medium text-stone-800 hover:text-forest"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 grid grid-cols-2 gap-3 pt-2">
            <Link
              href="/login"
              onClick={() => setMenuOpen(false)}
              className="inline-flex min-h-12 items-center justify-center rounded-lg border border-forest/30 px-4 text-base font-semibold text-forest hover:bg-mint/50"
            >
              {t.nav.login}
            </Link>
            <Link
              href="/register"
              onClick={() => setMenuOpen(false)}
              className="inline-flex min-h-12 items-center justify-center rounded-lg bg-forest px-4 text-base font-semibold text-white hover:bg-forest-dark"
            >
              {t.nav.register}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
