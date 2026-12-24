import type { Metadata } from "next";
import { AdminPlaceholder } from "@/components/admin/AdminPlaceholder";

export const metadata: Metadata = {
  title: "Statistics — KhetDrishti Admin",
};

export default function AdminStatisticsPage() {
  return <AdminPlaceholder title="Statistics" />;
}
