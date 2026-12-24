import type { Metadata } from "next";
import { AdminPlaceholder } from "@/components/admin/AdminPlaceholder";

export const metadata: Metadata = {
  title: "Notices — KhetDrishti Admin",
};

export default function AdminNoticesPage() {
  return <AdminPlaceholder title="Notices" />;
}
