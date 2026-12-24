import { Suspense } from "react";
import type { Metadata } from "next";
import { Prisma } from "@/lib/generated/prisma/client";
import {
  ExpertAccounts,
  ExpertAccountsLoading,
  type ExpertAccount,
} from "@/components/admin/ExpertAccounts";
import { requireAdminUser } from "@/lib/auth";
import { hasLastLoginAtColumn } from "@/lib/last-login";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Expert accounts — KhetDrishti Admin",
};

async function ExpertAccountsContent() {
  await requireAdminUser();
  let experts: ExpertAccount[] = [];
  let showLastLogin = false;
  let loadError = false;

  try {
    showLastLogin = await hasLastLoginAtColumn();
    if (showLastLogin) {
      const records = await prisma.$queryRaw<
        Array<{
          id: string;
          name: string;
          phone: string;
          isActive: boolean;
          createdAt: Date;
          lastLoginAt: Date | null;
        }>
      >(
        Prisma.sql`SELECT "id", "name", "phone", "isActive", "createdAt", "lastLoginAt" FROM "User" WHERE "role" = 'EXPERT' ORDER BY "createdAt" DESC`
      );
      experts = records.map((expert) => ({
        id: expert.id,
        name: expert.name,
        phone: expert.phone,
        isActive: expert.isActive,
        createdAt: expert.createdAt.toISOString(),
        lastLoginAt: expert.lastLoginAt?.toISOString() ?? null,
      }));
    } else {
      const records = await prisma.user.findMany({
        where: { role: "EXPERT" },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          phone: true,
          isActive: true,
          createdAt: true,
        },
      });
      experts = records.map((expert) => ({
        id: expert.id,
        name: expert.name,
        phone: expert.phone,
        isActive: expert.isActive,
        createdAt: expert.createdAt.toISOString(),
        lastLoginAt: null,
      }));
    }
  } catch {
    loadError = true;
    experts = [];
  }

  return (
    <ExpertAccounts
      initialExperts={experts}
      showLastLogin={showLastLogin}
      loadError={loadError}
    />
  );
}

export default function AdminExpertsPage() {
  return (
    <Suspense fallback={<ExpertAccountsLoading />}>
      <ExpertAccountsContent />
    </Suspense>
  );
}
