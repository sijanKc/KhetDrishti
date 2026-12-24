import { Suspense } from "react";
import type { Metadata } from "next";
import { ExpertDashboard } from "@/components/ExpertDashboard";
import { DashboardLoadingFallback } from "@/components/DashboardShell";
import { requireRoleUser } from "@/lib/auth";
import { hasLastLoginAtColumn } from "@/lib/last-login";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/lib/generated/prisma/client";
import { requeueExpiredTakenCases } from "@/lib/expert-queue";

export const metadata: Metadata = {
  title: "Expert Dashboard — KhetDrishti (खेतदृष्टि)",
};

async function ExpertDashboardContent() {
  const user = await requireRoleUser("EXPERT", "/expert/login");
  let lastLoginAt: string | null = null;
  if (await hasLastLoginAtColumn()) {
    const records = await prisma.$queryRaw<
      Array<{ lastLoginAt: Date | null }>
    >(
      Prisma.sql`SELECT "lastLoginAt" FROM "User" WHERE "id" = ${user.id}`
    );
    lastLoginAt =
      records[0]?.lastLoginAt?.toISOString().slice(0, 10) ?? null;
  }

  let counts: {
    pendingCases: number;
    myTakenCases: number;
    answeredToday: number;
    answeredTotal: number;
  } | null = null;
  try {
    await requeueExpiredTakenCases();
    const now = new Date();
    const offsetMinutes = 5 * 60 + 45;
    const kathmanduTime = new Date(now.getTime() + offsetMinutes * 60 * 1000);
    const dayStart = new Date(
      Date.UTC(
        kathmanduTime.getUTCFullYear(),
        kathmanduTime.getUTCMonth(),
        kathmanduTime.getUTCDate()
      ) -
        offsetMinutes * 60 * 1000
    );
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
    const [pendingCases, myTakenCases, answeredToday, answeredTotal] =
      await Promise.all([
        prisma.reviewCase.count({ where: { status: "PENDING" } }),
        prisma.reviewCase.count({
          where: { status: "TAKEN", takenById: user.id },
        }),
        prisma.reviewCase.count({
          where: {
            status: "ANSWERED",
            takenById: user.id,
            answeredAt: { gte: dayStart, lt: dayEnd },
          },
        }),
        prisma.reviewCase.count({
          where: { status: "ANSWERED", takenById: user.id },
        }),
      ]);
    counts = { pendingCases, myTakenCases, answeredToday, answeredTotal };
  } catch {
    counts = null;
  }

  return (
    <ExpertDashboard
      name={user.name}
      lastLoginAt={lastLoginAt}
      counts={counts}
    />
  );
}

export default function ExpertDashboardPage() {
  return (
    <Suspense fallback={<DashboardLoadingFallback />}>
      <ExpertDashboardContent />
    </Suspense>
  );
}
