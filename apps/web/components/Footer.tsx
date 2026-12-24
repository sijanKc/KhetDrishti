"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";

interface FooterProps {
  dashboardHref?: string | null;
}

// Footer with logo, short description, navigation links, and copyright notice.
export function Footer({ dashboardHref = null }: FooterProps) {
  const { t } = useLanguage();
  const logoHref = dashboardHref ?? "/";

  return (
    <footer className="bg-forest text-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          {/* Brand logo and one-line description */}
          <div className="max-w-md">
            <Link
              href={logoHref}
              className="inline-flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Image
                src="/logo.png"
                alt={t.brand.logoAlt}
                width={40}
                height={40}
                className="h-10 w-10 rounded-full bg-white object-contain p-0.5"
              />
              <span className="text-lg font-bold">{t.brand.name}</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-mint">
              {t.footer.description}
            </p>
          </div>

          {/* Primary page links */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-mint">
              {t.footer.linksTitle}
            </h2>
            <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
              {dashboardHref ? (
                <li>
                  <Link
                    href={dashboardHref}
                    className="inline-flex min-h-10 items-center hover:text-mint hover:underline"
                  >
                    {t.footer.dashboard}
                  </Link>
                </li>
              ) : (
                <>
                  <li>
                    <Link
                      href="/"
                      className="inline-flex min-h-10 items-center hover:text-mint hover:underline"
                    >
                      {t.footer.home}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/login"
                      className="inline-flex min-h-10 items-center hover:text-mint hover:underline"
                    >
                      {t.footer.login}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/register"
                      className="inline-flex min-h-10 items-center hover:text-mint hover:underline"
                    >
                      {t.footer.register}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/expert/login"
                      className="inline-flex min-h-10 items-center font-semibold text-white hover:text-mint hover:underline"
                    >
                      {t.footer.experts}
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>

        {/* Copyright bar */}
        <div className="mt-10 border-t border-white/15 pt-6 text-sm text-mint">
          <p>{t.footer.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
