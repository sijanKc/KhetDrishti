import { Suspense } from "react";
import {
  ExpertHistoryList,
  type ExpertHistoryFilters,
  type ExpertHistoryItem,
} from "@/components/expert/ExpertHistoryList";
import { ExpertFrame } from "@/components/expert/ExpertFrame";
import { ExpertLoadingFallback } from "@/components/expert/ExpertLoadingFallback";
import { ExpertPageError } from "@/components/expert/ExpertPageError";
import { requireRoleUser } from "@/lib/auth";
import { logExpertServerError } from "@/lib/expert-errors";
import { requeueExpiredTakenCases } from "@/lib/expert-queue";
import { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { expertHistoryQuerySchema } from "@/lib/validation";

const PAGE_SIZE = 20;

function kathmanduDateStart(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, day ?? 1) - 345 * 60_000);
}

async function ExpertHistoryContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireRoleUser("EXPERT", "/expert/login");
  const parsed = expertHistoryQuerySchema.safeParse(await searchParams);
  const filters: ExpertHistoryFilters = parsed.success
    ? parsed.data
    : { page: 1, crop: "all", agreement: "all" };
  let pendingCount: number | null = null;
  if (!parsed.success) {
    try {
      await requeueExpiredTakenCases();
      pendingCount = await prisma.reviewCase.count({ where: { status: "PENDING" } });
    } catch (error) {
      logExpertServerError("history-pending-count", error);
    }
    return (
      <ExpertFrame name={user.name} pendingCount={pendingCount}>
        <p role="alert" aria-live="polite" className="rounded-xl bg-red-50 p-4 font-medium text-crimson">
          <ExpertPageError page="invalidFilters" />
        </p>
      </ExpertFrame>
    );
  }

  let cases: ExpertHistoryItem[] = [];
  let agreed = 0;
  let disagreed = 0;
  let page = filters.page;
  let pageCount = 1;
  let failed = false;
  try {
    await requeueExpiredTakenCases();
    const whereParts = [
      Prisma.sql`"status"::text = 'ANSWERED' AND "takenById" = ${user.id}`,
    ];
    if (filters.crop !== "all") {
      whereParts.push(Prisma.sql`"crop" = ${filters.crop}`);
    }
    if (filters.from) {
      whereParts.push(
        Prisma.sql`"answeredAt" >= ${kathmanduDateStart(filters.from)}`
      );
    }
    if (filters.to) {
      whereParts.push(
        Prisma.sql`"answeredAt" < ${new Date(kathmanduDateStart(filters.to).getTime() + 86_400_000)}`
      );
    }
    if (filters.agreement === "agreed") {
      whereParts.push(Prisma.sql`"expertLabel" = "modelTopCode"`);
    } else if (filters.agreement === "disagreed") {
      whereParts.push(Prisma.sql`"expertLabel" IS DISTINCT FROM "modelTopCode"`);
    }
    const where = Prisma.join(whereParts, " AND ");
    const [summaryRows, totalRows, pending] = await Promise.all([
      prisma.$queryRaw<
        Array<{ agreed: number; disagreed: number }>
      >(Prisma.sql`
        SELECT
          COUNT(*) FILTER (WHERE "expertLabel" = "modelTopCode")::int AS "agreed",
          COUNT(*) FILTER (WHERE "expertLabel" IS DISTINCT FROM "modelTopCode")::int AS "disagreed"
        FROM "ReviewCase" WHERE ${where}
      `),
      prisma.$queryRaw<Array<{ total: number }>>(
        Prisma.sql`SELECT COUNT(*)::int AS "total" FROM "ReviewCase" WHERE ${where}`
      ),
      prisma.reviewCase.count({ where: { status: "PENDING" } }),
    ]);
    const total = totalRows[0]?.total ?? 0;
    pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
    page = Math.min(filters.page, pageCount);
    const rows = await prisma.$queryRaw<
      Array<{
        id: string;
        crop: string;
        modelTopCode: string;
        expertLabel: string | null;
        answeredAt: Date | null;
      }>
    >(Prisma.sql`
      SELECT "id", "crop", "modelTopCode", "expertLabel", "answeredAt"
      FROM "ReviewCase"
      WHERE ${where}
      ORDER BY "answeredAt" DESC NULLS LAST, "id" DESC
      LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}
    `);
    cases = rows.map((row) => ({
      id: row.id,
      crop: row.crop,
      modelTopCode: row.modelTopCode,
      expertLabel: row.expertLabel ?? "unknown",
      answeredAt: row.answeredAt?.toISOString() ?? null,
      agreed: row.expertLabel === row.modelTopCode,
    }));
    agreed = summaryRows[0]?.agreed ?? 0;
    disagreed = summaryRows[0]?.disagreed ?? 0;
    pendingCount = pending;
  } catch (error) {
    logExpertServerError("history-db", error);
    failed = true;
  }

  return (
    <ExpertFrame name={user.name} pendingCount={pendingCount}>
      {failed ? (
        <p role="alert" aria-live="polite" className="rounded-xl bg-red-50 p-4 font-medium text-crimson">
          <ExpertPageError page="historyLoadError" />
        </p>
      ) : (
        <ExpertHistoryList
          cases={cases}
          agreed={agreed}
          disagreed={disagreed}
          page={page}
          pageCount={pageCount}
          filters={filters}
        />
      )}
    </ExpertFrame>
  );
}

export default function ExpertHistoryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<ExpertLoadingFallback />}>
      <ExpertHistoryContent searchParams={searchParams} />
    </Suspense>
  );
}
