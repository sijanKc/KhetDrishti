import { Suspense } from "react";
import {
  ExpertQueueList,
  ExpertQueueLoadError,
  type ExpertQueueItem,
} from "@/components/expert/ExpertQueueList";
import { ExpertFrame } from "@/components/expert/ExpertFrame";
import { DashboardLoadingFallback } from "@/components/DashboardShell";
import { requireRoleUser } from "@/lib/auth";
import { MaxHeap } from "@/lib/dsa/maxHeap";
import { priorityScore, requeueExpiredTakenCases } from "@/lib/expert-queue";
import { prisma } from "@/lib/prisma";
import { pageQuerySchema } from "@/lib/validation";

const PAGE_SIZE = 20;
const QUEUE_LOAD_LIMIT = 200;

async function ExpertQueueContent({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const user = await requireRoleUser("EXPERT", "/expert/login");
  const params = await searchParams;
  const parsedPage = pageQuerySchema.safeParse({ page: params.page ?? "1" });
  const requestedPage = parsedPage.success ? parsedPage.data.page : 1;

  let data: { cases: ExpertQueueItem[]; page: number; pageCount: number } | null =
    null;
  try {
    await requeueExpiredTakenCases();
    const pending = await prisma.reviewCase.findMany({
      where: { status: "PENDING" },
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      take: QUEUE_LOAD_LIMIT,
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
    const heap = new MaxHeap<(typeof pending)[number]>((reviewCase) =>
      priorityScore(reviewCase, now)
    );
    for (const reviewCase of pending) {
      heap.insert(reviewCase);
    }

    const ordered: typeof pending = [];
    while (!heap.isEmpty()) {
      const next = heap.extractMax();
      if (next) {
        ordered.push(next);
      }
    }
    const pageCount = Math.max(1, Math.ceil(ordered.length / PAGE_SIZE));
    const page = Math.min(requestedPage, pageCount);
    const rows = ordered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
    data = {
      cases: rows.map((reviewCase) => ({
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
          })),
      page,
      pageCount,
    };
  } catch {
    data = null;
  }

  if (!data) {
    return (
      <ExpertFrame name={user.name}>
        <p role="alert" aria-live="polite" className="rounded-xl bg-red-50 p-4 font-medium text-crimson">
          <ExpertQueueLoadError />
        </p>
      </ExpertFrame>
    );
  }
  return (
    <ExpertFrame name={user.name}>
      <ExpertQueueList
        cases={data.cases}
        page={data.page}
        pageCount={data.pageCount}
      />
    </ExpertFrame>
  );
}

export default function ExpertQueuePage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  return (
    <Suspense fallback={<DashboardLoadingFallback />}>
      <ExpertQueueContent searchParams={searchParams} />
    </Suspense>
  );
}
