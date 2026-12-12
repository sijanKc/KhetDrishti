"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { Check } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

interface AuthShellProps {
  heading: string;
  body: string;
  points: readonly string[];
  maxWidthClass?: string;
  children: ReactNode;
}

// Shared two-column frame for /login and /register so both match the landing page aesthetic.
export function AuthShell({
  heading,
  body,
  points,
  maxWidthClass = "max-w-5xl",
  children,
}: AuthShellProps) {
  const { t } = useLanguage();

  return (
    <div className="relative overflow-hidden bg-mint-soft/45 px-4 py-8 sm:px-6 sm:py-12">
      {/* Subtle terraced hill & Himalayan silhouette SVG matching the Hero section */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 420"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-56 w-full text-forest"
      >
        <path
          d="M0 325 L190 190 L330 255 L510 125 L680 235 L860 110 L1040 225 L1220 150 L1440 250 L1440 420 L0 420 Z"
          fill="currentColor"
          opacity="0.03"
        />
        <path
          d="M0 320 Q360 265 720 310 T1440 295 L1440 420 L0 420 Z"
          fill="currentColor"
          opacity="0.04"
        />
        <path
          d="M0 360 Q380 320 760 355 T1440 345 L1440 420 L0 420 Z"
          fill="currentColor"
          opacity="0.05"
        />
      </svg>

      <div
        className={`relative mx-auto ${maxWidthClass} overflow-hidden rounded-2xl border border-forest/15 bg-white shadow-sm lg:grid lg:grid-cols-12`}
      >
        {/* Left forest-green brand panel */}
        <aside className="relative flex flex-col justify-between overflow-hidden bg-forest p-6 text-white sm:p-8 lg:col-span-4">
          {/* Decorative low-contrast terraced contour at the bottom of the green panel */}
          <svg
            aria-hidden="true"
            viewBox="0 0 400 180"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-32 w-full text-mint"
          >
            <path
              d="M0 95 Q120 45 240 85 T400 70 L400 180 L0 180 Z"
              fill="currentColor"
              opacity="0.07"
            />
            <path
              d="M0 130 Q140 90 280 125 T400 115 L400 180 L0 180 Z"
              fill="currentColor"
              opacity="0.09"
            />
          </svg>

          <div className="relative">
            <div className="flex items-center gap-3">
              <Image
                src="/logo.png"
                alt={t.brand.logoAlt}
                width={48}
                height={48}
                className="h-12 w-12 rounded-full bg-white object-contain p-0.5"
                priority
              />
              <div>
                <p className="text-lg font-bold leading-tight">
                  {t.brand.name}
                </p>
                <p className="text-xs text-mint">{t.brand.latinName}</p>
              </div>
            </div>

            <h2 className="mt-7 text-xl font-bold leading-snug sm:text-2xl">
              {heading}
            </h2>
            <div aria-hidden="true" className="mt-3 h-1 w-12 bg-crimson" />
            <p className="mt-4 text-sm leading-relaxed text-mint">{body}</p>
          </div>

          <ul className="relative mt-8 space-y-3 border-t border-white/15 pt-6 text-sm text-white/95">
            {points.map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-mint" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </aside>

        {/* Right white form panel */}
        <div className="p-6 sm:p-8 lg:col-span-8 lg:p-10">{children}</div>
      </div>
    </div>
  );
}
