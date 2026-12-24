import type { Metadata } from "next";
import { AdminPlaceholder } from "@/components/admin/AdminPlaceholder";

export const metadata: Metadata = {
  title: "System — KhetDrishti Admin",
};

export default function AdminSystemPage() {
  return <AdminPlaceholder title="System" />;
}
