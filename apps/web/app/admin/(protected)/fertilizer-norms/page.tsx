import type { Metadata } from "next";
import { AdminPlaceholder } from "@/components/admin/AdminPlaceholder";

export const metadata: Metadata = {
  title: "Fertilizer norms — KhetDrishti Admin",
};

export default function AdminFertilizerNormsPage() {
  return <AdminPlaceholder title="Fertilizer norms" />;
}
