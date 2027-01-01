import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import {
  FarmerDetailError,
  FarmerDetailView,
  FarmersLoading,
  type AdminFarmerDetail,
} from "@/components/admin/FarmersViews";
import { requireAdminUser } from "@/lib/auth";
import { maskPhone } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Farmer details — KhetDrishti Admin",
};

async function FarmerDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminUser();
  const parsedParams = z
    .object({ id: z.string().min(1).max(64) })
    .strict()
    .safeParse(await params);

  if (!parsedParams.success) {
    notFound();
  }

  let farmer: AdminFarmerDetail | null = null;
  let failed = false;
  try {
    const record = await prisma.user.findFirst({
      where: {
        id: parsedParams.data.id,
        role: "FARMER",
      },
      select: {
        id: true,
        name: true,
        phone: true,
        isActive: true,
        mustChangePassword: true,
        createdAt: true,
        profile: {
          select: {
            province: true,
            district: true,
            palika: true,
            researchConsent: true,
          },
        },
        _count: {
          select: {
            scans: true,
            plots: true,
          },
        },
      },
    });

    if (record) {
      farmer = {
        id: record.id,
        name: record.name,
        maskedPhone: maskPhone(record.phone),
        province: record.profile?.province ?? "",
        district: record.profile?.district ?? "",
        palika: record.profile?.palika ?? "",
        researchConsent: record.profile?.researchConsent ?? null,
        isActive: record.isActive,
        mustChangePassword: record.mustChangePassword,
        memberSince: record.createdAt.toISOString(),
        scanCount: record._count.scans,
        plotCount: record._count.plots,
      };
    }
  } catch {
    failed = true;
  }

  if (failed) {
    return <FarmerDetailError />;
  }
  if (!farmer) {
    notFound();
  }

  return <FarmerDetailView farmer={farmer} />;
}

export default function AdminFarmerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<FarmersLoading detail />}>
      <FarmerDetailContent params={params} />
    </Suspense>
  );
}
