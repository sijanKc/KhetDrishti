import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAdminUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Fertilizer norms — KhetDrishti Admin",
};

export default async function AdminFertilizerNormsPage() {
  await requireAdminUser();
  redirect("/admin/norms");
}
