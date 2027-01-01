import { Suspense, type ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdminUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function AdminAuthGate({ children }: { children: ReactNode }) {
  await requireAdminUser();
  let pendingResetCount: number | null = null;
  try {
    pendingResetCount = await prisma.passwordResetRequest.count({
      where: { status: "PENDING" },
    });
  } catch {
    pendingResetCount = null;
  }
  return (
    <AdminShell pendingResetCount={pendingResetCount}>{children}</AdminShell>
  );
}

function AdminLoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-stone-50 px-4">
      <div className="rounded-xl border border-stone-200 bg-white px-6 py-4 text-sm font-medium text-stone-600 shadow-xs">
        Loading…
      </div>
    </div>
  );
}

export default function AdminProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<AdminLoadingFallback />}>
      <AdminAuthGate>{children}</AdminAuthGate>
    </Suspense>
  );
}
