import { Suspense } from "react";
import type { Metadata } from "next";
import { FarmManager } from "@/components/dashboard/FarmManager";
import { requireRoleUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "My Farm — KhetDrishti (खेतदृष्टि)",
};

function FarmFallback() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="h-48 animate-pulse rounded-2xl bg-white/80" />
    </div>
  );
}

async function FarmContent() {
  const user = await requireRoleUser("FARMER");

  const plots = await prisma.plot.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      crop: true,
      area: true,
      unit: true,
      plantedOn: true,
      createdAt: true,
    },
  });

  return (
    <FarmManager
      initialPlots={plots.map((plot) => ({
        ...plot,
        plantedOn: plot.plantedOn ? plot.plantedOn.toISOString() : null,
        createdAt: plot.createdAt.toISOString(),
      }))}
    />
  );
}

export default function FarmPage() {
  return (
    <Suspense fallback={<FarmFallback />}>
      <FarmContent />
    </Suspense>
  );
}
