import { Suspense } from "react";
import type { Metadata } from "next";
import { FarmerHomeView } from "@/components/dashboard/FarmerHomeView";
import { requireRoleUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Farmer Dashboard — KhetDrishti (खेतदृष्टि)",
};

function SectionFallback() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="h-36 animate-pulse rounded-2xl bg-white/80" />
    </div>
  );
}

async function FarmerHomeContent() {
  const user = await requireRoleUser("FARMER");

  const now = new Date();
  const startOfMonth = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)
  );

  const [totalScans, monthScans, lastScan] = await Promise.all([
    prisma.scan.count({ where: { userId: user.id } }),
    prisma.scan.count({
      where: { userId: user.id, createdAt: { gte: startOfMonth } },
    }),
    prisma.scan.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        crop: true,
        topCode: true,
        topConfidence: true,
        uncertain: true,
        createdAt: true,
      },
    }),
  ]);

  return (
    <FarmerHomeView
      name={user.name}
      role={user.role}
      totalScans={totalScans}
      monthScans={monthScans}
      lastScan={
        lastScan
          ? {
              ...lastScan,
              createdAt: lastScan.createdAt.toISOString(),
            }
          : null
      }
    />
  );
}

export default function FarmerDashboardPage() {
  return (
    <Suspense fallback={<SectionFallback />}>
      <FarmerHomeContent />
    </Suspense>
  );
}
