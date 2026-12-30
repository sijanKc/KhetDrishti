import { Suspense } from "react";
import { ExpertFrame } from "@/components/expert/ExpertFrame";
import { ExpertLoadingFallback } from "@/components/expert/ExpertLoadingFallback";
import { requireRoleUser } from "@/lib/auth";
import { logExpertServerError } from "@/lib/expert-errors";
import { requeueExpiredTakenCases } from "@/lib/expert-queue";
import { prisma } from "@/lib/prisma";
import { ExpertReferenceComingSoon } from "@/components/expert/ExpertReferenceComingSoon";

async function ExpertReferenceContent() {
  const user = await requireRoleUser("EXPERT", "/expert/login");
  let pendingCount: number | null = null;
  try {
    await requeueExpiredTakenCases();
    pendingCount = await prisma.reviewCase.count({ where: { status: "PENDING" } });
  } catch (error) {
    logExpertServerError("reference-pending-count", error);
  }

  return (
    <ExpertFrame name={user.name} pendingCount={pendingCount}>
      <ExpertReferenceComingSoon pendingCountFailed={pendingCount === null} />
    </ExpertFrame>
  );
}

export default function ExpertReferencePage() {
  return (
    <Suspense fallback={<ExpertLoadingFallback />}>
      <ExpertReferenceContent />
    </Suspense>
  );
}
