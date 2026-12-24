import { Suspense } from "react";
import type { Metadata } from "next";
import {
  FertilizerCalculatorView,
  type SavedPlotOption,
} from "@/components/fertilizer/FertilizerCalculatorView";
import { requireRoleUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Fertilizer Calculator — KhetDrishti (खेतदृष्टि)",
};

function FertilizerFallback() {
  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-10 sm:px-6">
      <div className="h-20 animate-pulse rounded-2xl bg-white/80" />
      <div className="h-64 animate-pulse rounded-2xl bg-white/80" />
    </div>
  );
}

async function FertilizerContent({
  searchParams,
}: {
  searchParams: Promise<{ plotId?: string | string[] }>;
}) {
  const user = await requireRoleUser("FARMER");

  const resolvedParams = await searchParams;
  const rawPlotId = resolvedParams.plotId;
  const initialPlotId =
    typeof rawPlotId === "string" ? rawPlotId : undefined;

  let plots: SavedPlotOption[] = [];
  let plotsLoadError = false;

  try {
    plots = await prisma.plot.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        crop: true,
        area: true,
        unit: true,
      },
    });
  } catch {
    plotsLoadError = true;
  }

  return (
    <FertilizerCalculatorView
      plots={plots}
      initialPlotId={initialPlotId}
      plotsLoadError={plotsLoadError}
    />
  );
}

export default function FertilizerCalculatorPage({
  searchParams,
}: {
  searchParams: Promise<{ plotId?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<FertilizerFallback />}>
      <FertilizerContent searchParams={searchParams} />
    </Suspense>
  );
}
