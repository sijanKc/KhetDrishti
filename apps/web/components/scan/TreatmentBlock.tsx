"use client";

import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";

interface TreatmentBlockProps {
  title: string;
  icon: ReactNode;
  defaultOpen?: boolean;
  fallbackLabel?: string | null;
  children: ReactNode;
}

// Collapsible single-idea treatment block using plain <details> for zero-JS accessibility.
// Preserves exact stored plain text and line breaks; never renders HTML.
export function TreatmentBlock({
  title,
  icon,
  defaultOpen = false,
  fallbackLabel = null,
  children,
}: TreatmentBlockProps) {
  return (
    <details
      open={defaultOpen}
      className="group rounded-[16px] border border-forest/15 bg-white"
    >
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 rounded-[16px] px-4 py-3 text-left transition-colors hover:bg-mint-soft/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest [&::-webkit-details-marker]:hidden">
        <span className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-mint text-forest"
          >
            {icon}
          </span>
          <span className="text-base font-bold text-stone-900 sm:text-lg">
            {title}
          </span>
        </span>

        <span className="flex shrink-0 items-center gap-2">
          {fallbackLabel && (
            <span className="rounded-full border border-stone-200 bg-stone-50 px-2.5 py-0.5 text-xs font-medium text-stone-600">
              {fallbackLabel}
            </span>
          )}
          <ChevronDown
            aria-hidden="true"
            className="h-5 w-5 text-forest transition-transform group-open:rotate-180"
          />
        </span>
      </summary>

      <div className="border-t border-stone-100 px-4 py-4 text-base leading-relaxed text-stone-800 sm:px-5">
        {children}
      </div>
    </details>
  );
}
