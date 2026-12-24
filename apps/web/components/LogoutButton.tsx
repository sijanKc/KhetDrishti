"use client";

import { useState } from "react";
import { Loader2, LogOut } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

interface LogoutButtonProps {
  redirectTo?: string;
}

export function LogoutButton({ redirectTo = "/" }: LogoutButtonProps) {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    if (loading) {
      return;
    }
    setLoading(true);
    try {
      await fetch("/api/logout", { method: "POST" });
    } finally {
      // Full navigation clears client Router Cache so back button cannot show cached pages.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign(redirectTo);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-forest/30 bg-white px-4 text-sm font-semibold text-forest transition-colors hover:bg-mint/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? (
        <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
      ) : (
        <LogOut className="h-4 w-4 shrink-0" />
      )}
      <span>{t.dashboard.logoutBtn}</span>
    </button>
  );
}
