"use client";

import { useLanguage } from "@/components/LanguageProvider";

export function ExpertPageError({
  page,
}: {
  page: "caseLoadError" | "historyLoadError";
}) {
  const { t } = useLanguage();
  return <>{t.expertReview[page]}</>;
}
