import { Suspense } from "react";
import type { Metadata } from "next";
import type { Prisma } from "@/lib/generated/prisma/client";
import {
  FarmersLoading,
  FarmersListView,
  type AdminFarmerListItem,
} from "@/components/admin/FarmersViews";
import { requireAdminUser } from "@/lib/auth";
import { maskPhone } from "@/lib/format";
import { PROVINCES } from "@/lib/nepal-locations";
import { prisma } from "@/lib/prisma";
import { adminFarmerListQuerySchema } from "@/lib/validation";

export const metadata: Metadata = {
  title: "Farmers — KhetDrishti Admin",
};

const PAGE_SIZE = 20;

type SearchParams = Record<string, string | string[] | undefined>;

function dateDaysAgo(days: number): Date {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

async function FarmersContent({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireAdminUser();

  const rawParams = await searchParams;
  const params = Object.fromEntries(
    Object.entries(rawParams).filter(([, value]) => value !== undefined)
  );
  const parsed = adminFarmerListQuerySchema.safeParse(params);
  const defaults = adminFarmerListQuerySchema.parse({});
  let query = parsed.success ? parsed.data : defaults;
  const sevenDaysAgo = dateDaysAgo(7);
  let summary: {
    total: number;
    active: number;
    inactive: number;
    mustChangePassword: number;
    last7Days: number;
  } | null = null;

  let items: AdminFarmerListItem[] = [];
  let totalFarmers = 0;
  let pageCount = 0;
  let error = false;

  try {
    const [total, active, inactive, mustChangePassword, last7Days] =
      await Promise.all([
        prisma.user.count({ where: { role: "FARMER" } }),
        prisma.user.count({ where: { role: "FARMER", isActive: true } }),
        prisma.user.count({ where: { role: "FARMER", isActive: false } }),
        prisma.user.count({
          where: { role: "FARMER", mustChangePassword: true },
        }),
        prisma.user.count({
          where: { role: "FARMER", createdAt: { gte: sevenDaysAgo } },
        }),
      ]);
    summary = { total, active, inactive, mustChangePassword, last7Days };

    if (parsed.success) {
      const where: Prisma.UserWhereInput = { role: "FARMER" };

      if (query.status !== "all") {
        where.isActive = query.status === "active";
      }
      if (query.registered !== "any") {
        where.createdAt = { gte: dateDaysAgo(query.registered === "7d" ? 7 : 30) };
      }
      if (query.q) {
        where.OR = /^\d{4}$/.test(query.q)
          ? [{ phone: { endsWith: query.q } }]
          : [{ name: { contains: query.q, mode: "insensitive" } }];
      }
      const profileFilter: Prisma.FarmerProfileWhereInput = {};
      if (query.province !== "all") {
        profileFilter.province = query.province;
      }
      if (query.consent !== "all") {
        profileFilter.researchConsent = query.consent === "yes";
      }
      if (Object.keys(profileFilter).length > 0) {
        where.profile = { is: profileFilter };
      }

      const orderBy =
        query.sort === "name"
          ? [{ name: "asc" as const }, { id: "asc" as const }]
          : query.sort === "oldest"
            ? [{ createdAt: "asc" as const }, { id: "asc" as const }]
            : [{ createdAt: "desc" as const }, { id: "desc" as const }];

      const count = await prisma.user.count({ where });
      totalFarmers = count;
      pageCount = Math.ceil(count / PAGE_SIZE);
      if (pageCount > 0 && query.page > pageCount) {
        query = { ...query, page: pageCount };
      }
      const records = await prisma.user.findMany({
          where,
          orderBy,
          skip: (query.page - 1) * PAGE_SIZE,
          take: PAGE_SIZE,
          select: {
            id: true,
            name: true,
            phone: true,
            isActive: true,
            createdAt: true,
            profile: {
              select: {
                province: true,
                district: true,
              },
            },
          },
        });
      items = records.map((farmer) => ({
        id: farmer.id,
        name: farmer.name,
        maskedPhone: maskPhone(farmer.phone),
        province: farmer.profile?.province ?? "",
        district: farmer.profile?.district ?? "",
        isActive: farmer.isActive,
        createdAt: farmer.createdAt.toISOString(),
      }));
    }
  } catch {
    error = true;
    items = [];
  }

  return (
    <FarmersListView
      query={query}
      provinces={Object.keys(PROVINCES)}
      items={items}
      totalFarmers={totalFarmers}
      pageCount={pageCount}
      summary={summary}
      error={error}
      invalidQuery={!parsed.success}
    />
  );
}

export default function AdminFarmersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <Suspense fallback={<FarmersLoading />}>
      <FarmersContent searchParams={searchParams} />
    </Suspense>
  );
}
