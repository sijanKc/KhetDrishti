import type { Metadata } from "next";
import { AdminPlaceholder } from "@/components/admin/AdminPlaceholder";

export const metadata: Metadata = {
  title: "Knowledge base — KhetDrishti Admin",
};

export default function AdminKnowledgeBasePage() {
  return <AdminPlaceholder title="Knowledge base" />;
}
