import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { DashboardLoadingFallback } from "@/components/DashboardShell";
import { LogoutButton } from "@/components/LogoutButton";
import { PasswordChangeForm } from "@/components/PasswordChangeForm";
import { getActiveSessionUser } from "@/lib/auth";
import { getHomeForRole } from "@/lib/roles";

export const metadata: Metadata = {
  title: "Change password — KhetDrishti",
  robots: { index: false, follow: false },
};

async function ForcedPasswordChangeContent() {
  const user = await getActiveSessionUser({
    allowMustChangePassword: true,
  });
  if (!user) {
    redirect("/login");
  }
  if (!user.mustChangePassword) {
    redirect(getHomeForRole(user.role));
  }

  const logoutPath =
    user.role === "EXPERT"
      ? "/expert/login"
      : user.role === "ADMIN"
        ? "/admin/login"
        : "/login";

  return (
    <main className="flex min-h-screen items-center justify-center bg-mint-soft/45 px-4 py-8">
      <section className="w-full max-w-xl rounded-2xl border border-forest/15 bg-white p-6 shadow-sm sm:p-9">
        <header className="mb-7 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Image
              src="/logo.png"
              alt="KhetDrishti"
              width={44}
              height={44}
              className="h-11 w-11 rounded-full object-contain"
            />
            <span className="text-lg font-bold text-forest">KhetDrishti</span>
          </div>
          <LogoutButton redirectTo={logoutPath} />
        </header>
        <PasswordChangeForm forced />
      </section>
    </main>
  );
}

export default function ChangePasswordPage() {
  return (
    <Suspense fallback={<DashboardLoadingFallback />}>
      <ForcedPasswordChangeContent />
    </Suspense>
  );
}
