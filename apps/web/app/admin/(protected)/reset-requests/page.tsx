import { Suspense } from "react";
import type { Metadata } from "next";
import {
  ResetRequestsView,
  type AdminResetRequestItem,
  type ResetRequestStatusFilter,
} from "@/components/admin/ResetRequestsView";
import { requireAdminUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { adminResetRequestsQuerySchema } from "@/lib/validation";

export const metadata: Metadata = {
  title: "Password reset requests — KhetDrishti Admin",
};

const PAGE_SIZE = 20;

async function ResetRequestsContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminUser();
  const raw = await searchParams;
  const parsedQuery = adminResetRequestsQuerySchema.safeParse({
    status: typeof raw.status === "string" ? raw.status : undefined,
    page: typeof raw.page === "string" ? raw.page : undefined,
  });

  const statusFilter: ResetRequestStatusFilter = parsedQuery.success
    ? parsedQuery.data.status
    : "PENDING";
  const page = parsedQuery.success ? parsedQuery.data.page : 1;

  const where = statusFilter === "ALL" ? {} : { status: statusFilter };

  let items: AdminResetRequestItem[] = [];
  let totalCount = 0;
  let failed = false;

  try {
    const [rows, count] = await Promise.all([
      prisma.passwordResetRequest.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        select: {
          id: true,
          submittedName: true,
          submittedPhone: true,
          status: true,
          createdAt: true,
          handledAt: true,
          adminNote: true,
          user: {
            select: {
              name: true,
              phone: true,
              role: true,
              isActive: true,
            },
          },
        },
      }),
      prisma.passwordResetRequest.count({ where }),
    ]);

    totalCount = count;
    items = rows.map((row) => {
      const matched =
        row.user &&
        row.user.isActive &&
        (row.user.role === "FARMER" || row.user.role === "EXPERT")
          ? row.user
          : null;

      return {
        id: row.id,
        submittedName: row.submittedName,
        submittedPhone: row.submittedPhone,
        status: row.status,
        createdAt: row.createdAt.toISOString(),
        handledAt: row.handledAt ? row.handledAt.toISOString() : null,
        adminNote: row.adminNote,
        matchedRole:
          matched?.role === "FARMER" || matched?.role === "EXPERT"
            ? matched.role
            : null,
        matchedName: matched ? matched.name : null,
        matchedPhoneLast4: matched ? matched.phone.slice(-4) : null,
      };
    });
  } catch {
    failed = true;
  }

  const pageCount = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  return (
    <ResetRequestsView
      items={items}
      statusFilter={statusFilter}
      page={page}
      pageCount={pageCount}
      totalCount={totalCount}
      failed={failed}
    />
  );
}

function ResetRequestsFallback() {
  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <div className="h-8 w-56 animate-pulse rounded bg-stone-200" />
      <div className="h-12 w-full animate-pulse rounded-xl bg-stone-200" />
      <div className="h-64 w-full animate-pulse rounded-xl bg-stone-200" />
    </div>
  );
}

export default function AdminResetRequestsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<ResetRequestsFallback />}>
      <ResetRequestsContent searchParams={searchParams} />
    </Suspense>
  );
}
