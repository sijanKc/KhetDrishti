import { Suspense } from "react";
import {
  ExpertRepliesList,
  ExpertRepliesLoadError,
  type FarmerReviewCaseListItem,
} from "@/components/review/ExpertRepliesList";
import { DashboardLoadingFallback } from "@/components/DashboardShell";
import { requireRoleUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { pageQuerySchema } from "@/lib/validation";

const PAGE_SIZE = 20;

async function ExpertRepliesContent({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const user = await requireRoleUser("FARMER");
  const params = await searchParams;
  const parsedPage = pageQuerySchema.safeParse({ page: params.page ?? "1" });
  const page = parsedPage.success ? parsedPage.data.page : 1;

  let data: {
    cases: FarmerReviewCaseListItem[];
    page: number;
    pageCount: number;
  } | null = null;
  try {
    const where = { farmerId: user.id };
    const total = await prisma.reviewCase.count({ where });
    const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const currentPage = Math.min(page, pageCount);
    const rows = await prisma.reviewCase.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (currentPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: { id: true, crop: true, status: true, createdAt: true },
    });
    data = {
      cases: rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() })),
      page: currentPage,
      pageCount,
    };
  } catch {
    data = null;
  }

  if (!data) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-4xl px-4 py-8 text-sm font-medium text-crimson sm:px-6"
      >
        <ExpertRepliesLoadError />
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <ExpertRepliesList
        cases={data.cases}
        page={data.page}
        pageCount={data.pageCount}
      />
    </div>
  );
}

export default function ExpertRepliesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  return (
    <Suspense fallback={<DashboardLoadingFallback />}>
      <ExpertRepliesContent searchParams={searchParams} />
    </Suspense>
  );
}
