import { Suspense } from "react";
import {
  ExpertQueueList,
  ExpertQueueLoadError,
  type ExpertQueueFilters,
  type ExpertQueueItem,
} from "@/components/expert/ExpertQueueList";
import { ExpertFrame } from "@/components/expert/ExpertFrame";
import { ExpertLoadingFallback } from "@/components/expert/ExpertLoadingFallback";
import { ExpertPageError } from "@/components/expert/ExpertPageError";
import { requireRoleUser } from "@/lib/auth";
import { MaxHeap } from "@/lib/dsa/maxHeap";
import { logExpertServerError } from "@/lib/expert-errors";
import { priorityScore, requeueExpiredTakenCases } from "@/lib/expert-queue";
import { prisma } from "@/lib/prisma";
import { expertQueueQuerySchema } from "@/lib/validation";

const PAGE_SIZE = 20;

async function ExpertQueueContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireRoleUser("EXPERT", "/expert/login");
  const parsed = expertQueueQuerySchema.safeParse(await searchParams);
  const filters: ExpertQueueFilters = parsed.success
    ? parsed.data
    : { page: 1, crop: "all", priority: "all", waiting: "any" };

  if (!parsed.success) {
    let pendingCount: number | null = null;
    try {
      await requeueExpiredTakenCases();
      pendingCount = await prisma.reviewCase.count({ where: { status: "PENDING" } });
    } catch (error) {
      logExpertServerError("queue-pending-count", error);
    }
    return (
      <ExpertFrame name={user.name} pendingCount={pendingCount}>
        <p role="alert" aria-live="polite" className="rounded-xl bg-red-50 p-4 font-medium text-crimson">
          <ExpertPageError page="invalidFilters" />
        </p>
      </ExpertFrame>
    );
  }

  let cases: ExpertQueueItem[] = [];
  let page = filters.page;
  let pageCount = 1;
  let pendingCount: number | null = null;
  let updatedAt = new Date().toISOString();
  let loadFailed = false;
  try {
    await requeueExpiredTakenCases();
    const pending = await prisma.reviewCase.findMany({
      where: { status: "PENDING" },
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      select: {
        id: true,
        crop: true,
        modelTopCode: true,
        modelConfidence: true,
        cropMatch: true,
        createdAt: true,
        farmer: {
          select: {
            profile: { select: { province: true, district: true } },
          },
        },
      },
    });
    const now = new Date();
    updatedAt = now.toISOString();
    pendingCount = pending.length;

    const filtered = pending.filter((reviewCase) => {
      const waitHours = Math.max(
        0,
        (now.getTime() - reviewCase.createdAt.getTime()) / 3_600_000
      );
      const priority = priorityScore(reviewCase, now);
      if (filters.crop !== "all" && reviewCase.crop !== filters.crop) {
        return false;
      }
      if (
        filters.waiting !== "any" &&
        waitHours < Number.parseInt(filters.waiting, 10)
      ) {
        return false;
      }
      if (
        filters.priority === "high" &&
        priority < 0.6
      ) {
        return false;
      }
      if (
        filters.priority === "medium" &&
        (priority < 0.35 || priority >= 0.6)
      ) {
        return false;
      }
      if (filters.priority === "low" && priority >= 0.35) {
        return false;
      }
      return true;
    });

    const heap = new MaxHeap<(typeof filtered)[number]>((reviewCase) =>
      priorityScore(reviewCase, now)
    );
    filtered.forEach((reviewCase) => heap.insert(reviewCase));
    const ordered: typeof filtered = [];
    while (!heap.isEmpty()) {
      const next = heap.extractMax();
      if (next) {
        ordered.push(next);
      }
    }
    pageCount = Math.max(1, Math.ceil(ordered.length / PAGE_SIZE));
    page = Math.min(filters.page, pageCount);
    cases = ordered
      .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
      .map((reviewCase) => ({
        id: reviewCase.id,
        crop: reviewCase.crop,
        province: reviewCase.farmer.profile?.province ?? null,
        district: reviewCase.farmer.profile?.district ?? null,
        modelTopCode: reviewCase.modelTopCode,
        modelConfidence: reviewCase.modelConfidence,
        waitHours: Math.max(
          0,
          (now.getTime() - reviewCase.createdAt.getTime()) / 3_600_000
        ),
        priority: priorityScore(reviewCase, now),
      }));
  } catch (error) {
    logExpertServerError("queue-db", error);
    loadFailed = true;
  }

  if (loadFailed) {
    return (
      <ExpertFrame name={user.name} pendingCount={pendingCount}>
        <p role="alert" aria-live="polite" className="rounded-xl bg-red-50 p-4 font-medium text-crimson">
          <ExpertQueueLoadError />
        </p>
      </ExpertFrame>
    );
  }
  return (
    <ExpertFrame name={user.name} pendingCount={pendingCount}>
      <ExpertQueueList
        cases={cases}
        page={page}
        pageCount={pageCount}
        filters={filters}
        updatedAt={updatedAt}
      />
    </ExpertFrame>
  );
}

export default function ExpertQueuePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<ExpertLoadingFallback />}>
      <ExpertQueueContent searchParams={searchParams} />
    </Suspense>
  );
}
