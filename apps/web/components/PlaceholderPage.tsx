"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { LanguageToggle } from "@/components/LanguageToggle";

type PlaceholderVariant = "scan" | "login" | "register";

// Shared placeholder layout for /scan, /login, and /register until backend features are built.
export function PlaceholderPage({ variant }: { variant: PlaceholderVariant }) {
  const { t } = useLanguage();
  const pageText = t.placeholders[variant];

  return (
    <div className="flex min-h-screen flex-col bg-mint-soft/45 px-4 py-6 sm:px-6">
      {/* Top bar with language switcher */}
      <div className="mx-auto flex w-full max-w-2xl justify-end">
        <LanguageToggle />
      </div>

      {/* Centered placeholder card */}
      <main className="mx-auto flex w-full max-w-lg flex-1 items-center justify-center py-8">
        <div className="w-full rounded-xl border border-stone-200 bg-white p-6 text-center shadow-xs sm:p-10">
          <Link
            href="/"
            className="inline-flex flex-col items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest"
          >
            <Image
              src="/logo.png"
              alt={t.brand.logoAlt}
              width={64}
              height={64}
              className="h-16 w-16 rounded-full object-contain"
              priority
            />
            <span className="text-lg font-bold text-forest">
              {t.brand.name}
            </span>
          </Link>

          <div className="mt-5">
            <span className="inline-block border-b-2 border-crimson pb-0.5 text-xs font-bold text-crimson">
              {t.placeholders.comingSoonBadge}
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-bold text-stone-900 sm:text-3xl">
            {pageText.title}
          </h1>

          <p className="mt-3 text-lg font-semibold text-forest">
            {pageText.message}
          </p>

          <p className="mt-2 text-sm leading-relaxed text-stone-600">
            {pageText.detail}
          </p>

          <Link
            href="/"
            className="mt-8 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-forest px-6 text-base font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest sm:w-auto"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>{t.placeholders.backHome}</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
