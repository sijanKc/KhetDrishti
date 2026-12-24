"use client";

import { useLanguage } from "@/components/LanguageProvider";

export type ReviewCaseStatus = "PENDING" | "TAKEN" | "ANSWERED" | "CLOSED";

export function CaseStatusBadge({ status }: { status: ReviewCaseStatus }) {
  const { t } = useLanguage();
  const text = t.expertReview;
  const label =
    status === "PENDING"
      ? text.statusWaiting
      : status === "TAKEN"
        ? text.statusBeingReviewed
        : status === "ANSWERED"
          ? text.statusAnswered
          : text.statusClosed;
  const className =
    status === "ANSWERED"
      ? "bg-mint text-forest"
      : status === "TAKEN"
        ? "bg-blue-50 text-blue-800"
        : status === "CLOSED"
          ? "bg-stone-100 text-stone-700"
          : "bg-amber-50 text-amber-900";

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${className}`}>
      {label}
    </span>
  );
}
