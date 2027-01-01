import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { FertilizerNormAttention } from "@/components/admin/overview/FertilizerNormAttention";
import { OverviewStats } from "@/components/admin/overview/OverviewStats";
import { requireAdminUser } from "@/lib/auth";
import { getFertilizerNorms, isFertilizerNormReady } from "@/lib/fertilizer-norms";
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
  let pendingResetRequests: number | null = null;
  try {
    [pendingCases, answeredCases] = await Promise.all([
      prisma.reviewCase.count({ where: { status: "PENDING" } }),
      prisma.reviewCase.count({ where: { status: "ANSWERED" } }),
    ]);
  } catch {
    pendingCases = null;
    answeredCases = null;
  }
  try {
    pendingResetRequests = await prisma.passwordResetRequest.count({
      where: { status: "PENDING" },
    });
  } catch {
    pendingResetRequests = null;
  }
  let unverifiedNormCount: number | null = null;
  try {
    const norms = await getFertilizerNorms();
    unverifiedNormCount = norms.filter(
      (norm) => !isFertilizerNormReady(norm)
    ).length;
  } catch (error) {
    console.error("[admin:overview] Fertilizer norm count failed.", {
      type: error instanceof Error ? error.name : typeof error,
    });
  }

  const attentionItems: Array<{
    label: string;
    count: number;
    href: string;
  }> = [];
  if (pendingResetRequests !== null && pendingResetRequests > 0) {
    attentionItems.push({
      label: "Pending password reset requests",
      count: pendingResetRequests,
      href: "/admin/reset-requests",
    });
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

      <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
        <h2 className="text-lg font-bold text-stone-900">Needs attention</h2>
        {attentionItems.length > 0 ||
        (unverifiedNormCount !== null && unverifiedNormCount > 0) ? (
          <ul className="mt-3 divide-y divide-stone-100">
            {attentionItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex min-h-11 items-center justify-between gap-3 py-2 text-sm hover:text-[#14532D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
                >
                  <span className="flex items-center gap-2 font-medium text-stone-800">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                    {item.label}
                  </span>
                  <span className="font-semibold text-stone-900">
                    {item.count}
                  </span>
                </Link>
              </li>
            ))}
            <FertilizerNormAttention count={unverifiedNormCount} />
          </ul>
        ) : (
          <div className="mt-3 flex items-center gap-2.5 rounded-lg bg-stone-50 px-4 py-3 text-sm font-medium text-[#14532D]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              {pendingResetRequests === null || unverifiedNormCount === null
                ? "Not available yet"
                : "All clear"}
            </span>
          </div>
        )}
      </section>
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
