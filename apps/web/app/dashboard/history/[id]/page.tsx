import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ScanDetailView } from "@/components/dashboard/ScanDetailView";
import { requireRoleUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { PredictionItem } from "@/lib/scan-rules";

export const metadata: Metadata = {
  title: "Scan Details — KhetDrishti (खेतदृष्टि)",
};

function parseResults(raw: unknown): PredictionItem[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const items: PredictionItem[] = [];
  for (const entry of raw) {
    if (
      entry &&
      typeof entry === "object" &&
      "code" in entry &&
      "confidence" in entry &&
      typeof (entry as { code: unknown }).code === "string" &&
      typeof (entry as { confidence: unknown }).confidence === "number"
    ) {
      items.push({
        code: (entry as { code: string }).code,
        confidence: (entry as { confidence: number }).confidence,
      });
    }
  }
  return items;
}

function DetailFallback() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="h-64 animate-pulse rounded-2xl bg-white/80" />
    </div>
  );
}

async function ScanDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireRoleUser("FARMER");
  const { id } = await params;

  // Scope lookup by BOTH scan id and session userId.
  const scan = await prisma.scan.findFirst({
    where: { id, userId: user.id },
    select: {
      id: true,
      crop: true,
      cropMatch: true,
      topCode: true,
      topConfidence: true,
      results: true,
      uncertain: true,
      createdAt: true,
    },
  });

  if (!scan) {
    notFound();
  }

  return (
    <ScanDetailView
      scan={{
        id: scan.id,
        crop: scan.crop,
        cropMatch: scan.cropMatch,
        topCode: scan.topCode,
        topConfidence: scan.topConfidence,
        results: parseResults(scan.results),
        uncertain: scan.uncertain,
        createdAt: scan.createdAt.toISOString(),
      }}
    />
  );
}

export default function ScanDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<DetailFallback />}>
      <ScanDetailContent params={params} />
    </Suspense>
  );
}
