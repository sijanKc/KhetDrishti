import { Suspense } from "react";
import {
  ExpertMyCasesList,
  type ExpertMyCaseItem,
} from "@/components/expert/ExpertMyCasesList";
import { ExpertFrame } from "@/components/expert/ExpertFrame";
import { ExpertLoadingFallback } from "@/components/expert/ExpertLoadingFallback";
import { requireRoleUser } from "@/lib/auth";
import { logExpertServerError } from "@/lib/expert-errors";
import { requeueExpiredTakenCases } from "@/lib/expert-queue";
import { prisma } from "@/lib/prisma";

async function ExpertMyCasesContent() {
  const user = await requireRoleUser("EXPERT", "/expert/login");
  let cases: ExpertMyCaseItem[] = [];
  let pendingCount = 0;
  let failed = false;
  try {
    await requeueExpiredTakenCases();
    const [rows, count] = await Promise.all([
      prisma.reviewCase.findMany({
        where: { status: "TAKEN", takenById: user.id },
        orderBy: { takenAt: "asc" },
        select: {
          id: true,
          crop: true,
          modelTopCode: true,
          modelConfidence: true,
          takenAt: true,
        },
      }),
      prisma.reviewCase.count({ where: { status: "PENDING" } }),
    ]);
    cases = rows.map((row) => ({
      id: row.id,
      crop: row.crop,
      modelTopCode: row.modelTopCode,
      modelConfidence: row.modelConfidence,
      lockExpiresAt: row.takenAt
        ? new Date(row.takenAt.getTime() + 30 * 60 * 1000).toISOString()
        : null,
    }));
    pendingCount = count;
  } catch (error) {
    logExpertServerError("my-cases-db", error);
    failed = true;
  }
  return (
    <ExpertFrame name={user.name} pendingCount={pendingCount}>
      <ExpertMyCasesList cases={cases} failed={failed} />
    </ExpertFrame>
  );
}

export default function ExpertMyCasesPage() {
  return (
    <Suspense fallback={<ExpertLoadingFallback />}>
      <ExpertMyCasesContent />
    </Suspense>
  );
}
