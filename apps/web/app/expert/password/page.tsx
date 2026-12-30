import { Suspense } from "react";
import type { Metadata } from "next";
import { PasswordChangeForm } from "@/components/PasswordChangeForm";
import { ExpertFrame } from "@/components/expert/ExpertFrame";
import { ExpertLoadingFallback } from "@/components/expert/ExpertLoadingFallback";
import { ExpertPageError } from "@/components/expert/ExpertPageError";
import { requireRoleUser } from "@/lib/auth";
import { logExpertServerError } from "@/lib/expert-errors";
import { requeueExpiredTakenCases } from "@/lib/expert-queue";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Change password — KhetDrishti Expert",
};

async function ExpertPasswordContent() {
  const user = await requireRoleUser("EXPERT", "/expert/login");
  let pendingCount: number | null = null;
  let countFailed = false;
  try {
    await requeueExpiredTakenCases();
    pendingCount = await prisma.reviewCase.count({ where: { status: "PENDING" } });
  } catch (error) {
    logExpertServerError("password-pending-count", error);
    countFailed = true;
  }

  return (
    <ExpertFrame name={user.name} pendingCount={pendingCount}>
      <section className="space-y-4 rounded-2xl border border-forest/15 bg-white p-6 shadow-sm sm:p-9">
        {countFailed && (
          <p role="alert" aria-live="polite" className="rounded-xl bg-red-50 p-4 font-medium text-crimson">
            <ExpertPageError page="pendingCountLoadError" />
          </p>
        )}
        <PasswordChangeForm />
      </section>
    </ExpertFrame>
  );
}

export default function ExpertPasswordPage() {
  return (
    <Suspense fallback={<ExpertLoadingFallback />}>
      <ExpertPasswordContent />
    </Suspense>
  );
}
