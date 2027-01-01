"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

export function FertilizerNormAttention({ count }: { count: number | null }) {
  const { t } = useLanguage();
  const text = t.admin.norms;
  if (count === null || count === 0) {
    return null;
  }

  return (
    <li>
      <Link
        href="/admin/norms"
        className="flex min-h-11 items-center justify-between gap-3 py-2 text-sm hover:text-[#14532D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
      >
        <span className="flex items-center gap-2 font-medium text-stone-800">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
          {text.attentionLabel}
        </span>
        <span className="font-semibold text-stone-900">{count}</span>
      </Link>
    </li>
  );
}
