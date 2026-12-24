import { Suspense } from "react";
import { ExpertFrame } from "@/components/expert/ExpertFrame";
import {
  ExpertHistoryList,
  type ExpertHistoryItem,
} from "@/components/expert/ExpertHistoryList";
import { ExpertPageError } from "@/components/expert/ExpertPageError";
import { DashboardLoadingFallback } from "@/components/DashboardShell";
import { requireRoleUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { pageQuerySchema } from "@/lib/validation";

const PAGE_SIZE = 20;

async function ExpertHistoryContent({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const user = await requireRoleUser("EXPERT", "/expert/login");
  const params = await searchParams;
  const parsedPage = pageQuerySchema.safeParse({ page: params.page ?? "1" });
  const requestedPage = parsedPage.success ? parsedPage.data.page : 1;

  let data: {
    cases: ExpertHistoryItem[];
    agreed: number;
    disagreed: number;
    page: number;
    pageCount: number;
  } | null = null;
  try {
    const where = { status: "ANSWERED" as const, takenById: user.id };
    const total = await prisma.reviewCase.count({ where });
    const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const page = Math.min(requestedPage, pageCount);
    const [grouped, rows] = await Promise.all([
      prisma.reviewCase.groupBy({
        by: ["expertLabel", "modelTopCode"],
        where,
        _count: { _all: true },
      }),
      prisma.reviewCase.findMany({
        where,
        orderBy: { answeredAt: "desc" },
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        select: {
          id: true,
          crop: true,
          modelTopCode: true,
          expertLabel: true,
          answeredAt: true,
        },
      }),
    ]);
    const summary = grouped.reduce(
      (counts, row) => {
        if (row.expertLabel !== null && row.expertLabel === row.modelTopCode) {
          counts.agreed += row._count._all;
        } else {
          counts.disagreed += row._count._all;
        }
        return counts;
      },
      { agreed: 0, disagreed: 0 }
    );
    data = {
      cases: rows.map((row) => ({
            id: row.id,
            crop: row.crop,
            modelTopCode: row.modelTopCode,
            expertLabel: row.expertLabel ?? "unknown",
            answeredAt: row.answeredAt?.toISOString() ?? null,
            agreed: row.expertLabel === row.modelTopCode,
          })),
      agreed: summary.agreed,
      disagreed: summary.disagreed,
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
          <ExpertPageError page="historyLoadError" />
        </p>
      </ExpertFrame>
    );
  }
  return (
    <ExpertFrame name={user.name}>
      <ExpertHistoryList
        cases={data.cases}
        agreed={data.agreed}
        disagreed={data.disagreed}
        page={data.page}
        pageCount={data.pageCount}
      />
    </ExpertFrame>
  );
}

export default function ExpertHistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  return (
    <Suspense fallback={<DashboardLoadingFallback />}>
      <ExpertHistoryContent searchParams={searchParams} />
    </Suspense>
  );
}
