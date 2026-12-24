import type { Metadata } from "next";
import { AdminPlaceholder } from "@/components/admin/AdminPlaceholder";

export const metadata: Metadata = {
  title: "Audit log — KhetDrishti Admin",
};

export default function AdminAuditLogPage() {
  return <AdminPlaceholder title="Audit log" />;
}
