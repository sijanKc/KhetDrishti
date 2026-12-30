import { Suspense } from "react";
import type { Metadata } from "next";
import { ExpertDashboard } from "@/components/ExpertDashboard";
import { ExpertLoadingFallback } from "@/components/expert/ExpertLoadingFallback";
import { requireRoleUser } from "@/lib/auth";
import { logExpertServerError } from "@/lib/expert-errors";
import { MaxHeap } from "@/lib/dsa/maxHeap";
import { priorityScore, requeueExpiredTakenCases } from "@/lib/expert-queue";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Expert Dashboard — KhetDrishti (खेतदृष्टि)",
};

async function ExpertDashboardContent() {
  const user = await requireRoleUser("EXPERT", "/expert/login");
  let counts: {
    pendingCases: number;
    myTakenCases: number;
    answeredToday: number;
    answeredTotal: number;
    agreed: number;
    disagreed: number;
    averageMinutes: number | null;
  } | null = null;
  const urgentCases: Array<{
    id: string;
    crop: string;
    modelTopCode: string;
    modelConfidence: number;
    lockExpiresAt: string | null;
  }> = [];
  let activeCases: typeof urgentCases = [];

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
    const [pending, myTakenCases, answeredToday, summary, active] =
      await Promise.all([
        prisma.reviewCase.findMany({
          where: { status: "PENDING" },
          orderBy: [{ createdAt: "asc" }, { id: "asc" }],
          select: {
            id: true,
            crop: true,
            modelTopCode: true,
            modelConfidence: true,
            cropMatch: true,
            createdAt: true,
          },
        }),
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
        prisma.$queryRaw<
          Array<{
            answeredTotal: number;
            agreed: number;
            disagreed: number;
            answeredWithTiming: number;
            averageMinutes: number | null;
          }>
        >`
          SELECT
            COUNT(*)::int AS "answeredTotal",
            COUNT(*) FILTER (WHERE "expertLabel" = "modelTopCode")::int AS "agreed",
            COUNT(*) FILTER (WHERE "expertLabel" IS DISTINCT FROM "modelTopCode")::int AS "disagreed",
            COUNT(*) FILTER (
              WHERE "takenAt" IS NOT NULL AND "answeredAt" IS NOT NULL
            )::int AS "answeredWithTiming",
            AVG(EXTRACT(EPOCH FROM ("answeredAt" - "takenAt")) / 60)
              FILTER (WHERE "takenAt" IS NOT NULL AND "answeredAt" IS NOT NULL)
              AS "averageMinutes"
          FROM "ReviewCase"
          WHERE "status"::text = 'ANSWERED' AND "takenById" = ${user.id}
        `,
        prisma.reviewCase.findMany({
          where: { status: "TAKEN", takenById: user.id },
          orderBy: { takenAt: "asc" },
          take: 10,
          select: {
            id: true,
            crop: true,
            modelTopCode: true,
            modelConfidence: true,
            takenAt: true,
          },
        }),
      ]);

    const heap = new MaxHeap<(typeof pending)[number]>((item) =>
      priorityScore(item, now)
    );
    pending.forEach((item) => heap.insert(item));
    while (urgentCases.length < 3 && !heap.isEmpty()) {
      const next = heap.extractMax();
      if (next) {
        urgentCases.push({
          id: next.id,
          crop: next.crop,
          modelTopCode: next.modelTopCode,
          modelConfidence: next.modelConfidence,
          lockExpiresAt: null,
        });
      }
    }
    activeCases = active.map((item) => ({
      id: item.id,
      crop: item.crop,
      modelTopCode: item.modelTopCode,
      modelConfidence: item.modelConfidence,
      lockExpiresAt: item.takenAt
        ? new Date(item.takenAt.getTime() + 30 * 60 * 1000).toISOString()
        : null,
    }));
    const answered = summary[0];
    counts = {
      pendingCases: pending.length,
      myTakenCases,
      answeredToday,
      answeredTotal: answered?.answeredTotal ?? 0,
      agreed: answered?.agreed ?? 0,
      disagreed: answered?.disagreed ?? 0,
      averageMinutes:
        (answered?.answeredWithTiming ?? 0) >= 3 && answered?.averageMinutes != null
          ? Number(answered.averageMinutes)
          : null,
    };
  } catch (error) {
    logExpertServerError("overview-db", error);
  }

  return (
    <ExpertDashboard
      name={user.name}
      counts={counts}
      urgentCases={urgentCases}
      activeCases={activeCases}
    />
  );
}

export default function ExpertDashboardPage() {
  return (
    <Suspense fallback={<ExpertLoadingFallback />}>
      <ExpertDashboardContent />
    </Suspense>
  );
}
