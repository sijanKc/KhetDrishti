"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";

export function ExpertLockCountdown({ until }: { until: string | null }) {
  const { t } = useLanguage();
  const router = useRouter();
  const [now, setNow] = useState<number | null>(null);
  const refreshed = useRef(false);
  const expiresAt = until ? new Date(until).getTime() : Number.NaN;
  const remaining = Number.isFinite(expiresAt)
    ? Math.max(0, expiresAt - (now ?? expiresAt - 1))
    : 0;

  useEffect(() => {
    const update = () => setNow(Date.now());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (now !== null && until && now >= expiresAt && !refreshed.current) {
      refreshed.current = true;
      router.refresh();
    }
  }, [expiresAt, now, router, until]);

  useEffect(() => {
    refreshed.current = false;
  }, [until]);

  if (!until) {
    return <span>—</span>;
  }

  const totalSeconds = Math.ceil(remaining / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return (
    <span aria-live="polite" className="tabular-nums">
      {minutes} {t.expertReview.minutes} {seconds} {t.expertReview.seconds}
    </span>
  );
}
