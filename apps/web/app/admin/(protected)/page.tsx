import { Suspense } from "react";
import type { Metadata } from "next";
import { OverviewStats } from "@/components/admin/overview/OverviewStats";
import { requireAdminUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Overview — KhetDrishti Admin",
};

async function AdminOverviewContent() {
  await requireAdminUser();

  const [farmers, activeFarmers, experts, scans, plots] = await Promise.all([
    prisma.user.count({ where: { role: "FARMER" } }),
    prisma.user.count({ where: { role: "FARMER", isActive: true } }),
    prisma.user.count({ where: { role: "EXPERT" } }),
    prisma.scan.count(),
    prisma.plot.count(),
  ]);
  let pendingCases: number | null = null;
  let answeredCases: number | null = null;
  try {
    [pendingCases, answeredCases] = await Promise.all([
      prisma.reviewCase.count({ where: { status: "PENDING" } }),
      prisma.reviewCase.count({ where: { status: "ANSWERED" } }),
    ]);
  } catch {
    pendingCases = null;
    answeredCases = null;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900">
          Overview
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Live counts from the KhetDrishti database.
        </p>
      </div>

      <OverviewStats
        farmers={farmers}
        activeFarmers={activeFarmers}
        experts={experts}
        scans={scans}
        plots={plots}
        pendingCases={pendingCases}
        answeredCases={answeredCases}
      />
    </div>
  );
}

function OverviewFallback() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="h-8 w-40 animate-pulse rounded bg-stone-200" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 7 }).map((_, index) => (
          <div
            key={index}
            className="h-24 animate-pulse rounded-xl border border-stone-200 bg-white"
          />
        ))}
      </div>
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<OverviewFallback />}>
      <AdminOverviewContent />
    </Suspense>
  );
}
