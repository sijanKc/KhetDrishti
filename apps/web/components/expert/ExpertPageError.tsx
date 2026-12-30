"use client";

import { useLanguage } from "@/components/LanguageProvider";

export function ExpertPageError({
  page,
}: {
  page:
    | "caseLoadError"
    | "historyLoadError"
    | "queueLoadError"
    | "pendingCountLoadError"
    | "invalidFilters";
}) {
  const { t } = useLanguage();
  return <>{t.expertReview[page]}</>;
}
