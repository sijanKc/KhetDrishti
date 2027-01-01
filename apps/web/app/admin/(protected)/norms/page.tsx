import { Suspense } from "react";
import type { Metadata } from "next";
import {
  FertilizerNormsEditor,
  FertilizerNormsLoading,
} from "@/components/admin/FertilizerNormsEditor";
import { requireAdminUser } from "@/lib/auth";
import {
  emptyFertilizerNorm,
  FERTILIZER_CROPS,
  getFertilizerNorms,
} from "@/lib/fertilizer-norms";
import type { FertilizerNorm } from "@/lib/fertilizer-norms";

export const metadata: Metadata = {
  title: "Fertilizer norms — KhetDrishti Admin",
};

async function FertilizerNormsContent() {
  await requireAdminUser();
  let initialNorms: FertilizerNorm[];
  let loadError = false;
  try {
    initialNorms = await getFertilizerNorms();
  } catch (error) {
    loadError = true;
    console.error("[admin:norms] Load failed.", {
      type: error instanceof Error ? error.name : typeof error,
    });
    initialNorms = FERTILIZER_CROPS.map(emptyFertilizerNorm);
  }
  return (
    <FertilizerNormsEditor
      initialNorms={initialNorms}
      loadError={loadError}
    />
  );
}

export default function AdminFertilizerNormsPage() {
  return (
    <Suspense fallback={<FertilizerNormsLoading />}>
      <FertilizerNormsContent />
    </Suspense>
  );
}
