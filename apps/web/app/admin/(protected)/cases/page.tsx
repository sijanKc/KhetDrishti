import { Suspense } from "react";
import { CaseCounts } from "@/components/admin/overview/CaseCounts";
import { DashboardLoadingFallback } from "@/components/DashboardShell";
import { requireAdminUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function AdminCasesContent() {
  await requireAdminUser();
  let pending: number | null = null;
  let answered: number | null = null;
  try {
    [pending, answered] = await Promise.all([
      prisma.reviewCase.count({ where: { status: "PENDING" } }),
      prisma.reviewCase.count({ where: { status: "ANSWERED" } }),
    ]);
  } catch {
    pending = null;
    answered = null;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <CaseCounts pending={pending} answered={answered} />
    </div>
  );
}

export default function AdminCasesPage() {
  return (
    <Suspense fallback={<DashboardLoadingFallback />}>
      <AdminCasesContent />
    </Suspense>
  );
}
