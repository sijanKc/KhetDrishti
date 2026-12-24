import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PasswordChangeForm } from "@/components/PasswordChangeForm";
import { LanguageToggle } from "@/components/LanguageToggle";
import { LogoutButton } from "@/components/LogoutButton";
import { requireRoleUser } from "@/lib/auth";
import { DashboardLoadingFallback } from "@/components/DashboardShell";

export const metadata: Metadata = {
  title: "Change password — KhetDrishti Expert",
  robots: { index: false, follow: false },
};

async function ExpertPasswordContent() {
  await requireRoleUser("EXPERT", "/expert/login");

  return (
    <main className="min-h-screen bg-mint-soft/45 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-2xl">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-3">
          <Link
            href="/expert"
            className="flex min-h-12 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            <Image
              src="/logo.png"
              alt="KhetDrishti"
              width={42}
              height={42}
              className="h-10 w-10 rounded-full object-contain"
            />
            <span className="font-bold text-forest">KhetDrishti</span>
          </Link>
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <LogoutButton redirectTo="/expert/login" />
          </div>
        </header>
        <section className="rounded-2xl border border-forest/15 bg-white p-6 shadow-sm sm:p-9">
          <PasswordChangeForm />
        </section>
      </div>
    </main>
  );
}

export default function ExpertPasswordPage() {
  return (
    <Suspense fallback={<DashboardLoadingFallback />}>
      <ExpertPasswordContent />
    </Suspense>
  );
}
