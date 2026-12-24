import { Suspense } from "react";
import type { Metadata } from "next";
import { HistoryListView } from "@/components/dashboard/HistoryListView";
import { requireRoleUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Scan History — KhetDrishti (खेतदृष्टि)",
};

const PAGE_SIZE = 20;

function HistoryFallback() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="h-48 animate-pulse rounded-2xl bg-white/80" />
    </div>
  );
}

async function HistoryContent({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const user = await requireRoleUser("FARMER");
  const resolved = await searchParams;
  const rawPage = Number(resolved.page ?? "1");
  const requestedPage =
    Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const totalCount = await prisma.scan.count({
    where: { userId: user.id },
  });
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const page = Math.min(requestedPage, totalPages);

  const scans = await prisma.scan.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    select: {
      id: true,
      crop: true,
      topCode: true,
      topConfidence: true,
      uncertain: true,
      createdAt: true,
    },
  });

  return (
    <HistoryListView
      scans={scans.map((scan) => ({
        ...scan,
        createdAt: scan.createdAt.toISOString(),
      }))}
      page={page}
      totalPages={totalPages}
    />
  );
}

export default function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  return (
    <Suspense fallback={<HistoryFallback />}>
      <HistoryContent searchParams={searchParams} />
    </Suspense>
  );
}
