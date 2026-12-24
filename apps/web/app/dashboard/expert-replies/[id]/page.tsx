import { Suspense } from "react";
import { notFound } from "next/navigation";
import {
  FarmerReviewDetail,
  FarmerReviewLoadError,
  type FarmerReviewDetailData,
} from "@/components/review/FarmerReviewDetail";
import { DashboardLoadingFallback } from "@/components/DashboardShell";
import { requireRoleUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createSignedUrl } from "@/lib/storage";
import { reviewCaseIdSchema } from "@/lib/validation";

async function FarmerReviewDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireRoleUser("FARMER");
  const parsedParams = reviewCaseIdSchema.safeParse(await params);
  if (!parsedParams.success) {
    notFound();
  }

  let row;
  let loadFailed = false;
  try {
    row = await prisma.reviewCase.findFirst({
      where: { id: parsedParams.data.id, farmerId: user.id },
      select: {
        id: true,
        crop: true,
        modelTopCode: true,
        modelConfidence: true,
        farmerNote: true,
        photoPath: true,
        status: true,
        expertLabel: true,
        expertAdvice: true,
        needMorePhotos: true,
        createdAt: true,
      },
    });
  } catch {
    loadFailed = true;
  }
  if (loadFailed) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-5xl px-4 py-8 text-sm font-medium text-crimson sm:px-6"
      >
        <FarmerReviewLoadError />
      </div>
    );
  }
  if (!row) {
    notFound();
  }

  let photoUrl: string | null = null;
  try {
    photoUrl = await createSignedUrl(row.photoPath, 300);
  } catch {
    loadFailed = true;
  }
  if (loadFailed || !photoUrl) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-5xl px-4 py-8 text-sm font-medium text-crimson sm:px-6"
      >
        <FarmerReviewLoadError />
      </div>
    );
  }

  const reviewCase: FarmerReviewDetailData = {
    ...row,
    photoUrl,
    createdAt: row.createdAt.toISOString(),
  };
  return (
    <div className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-6 sm:py-8">
      <FarmerReviewDetail reviewCase={reviewCase} />
    </div>
  );
}

export default function FarmerReviewDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<DashboardLoadingFallback />}>
      <FarmerReviewDetailContent params={params} />
    </Suspense>
  );
}
