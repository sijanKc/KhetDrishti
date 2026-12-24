import type { Metadata } from "next";
import { AdminPlaceholder } from "@/components/admin/AdminPlaceholder";

export const metadata: Metadata = {
  title: "Account — KhetDrishti Admin",
};

export default function AdminAccountPage() {
  return <AdminPlaceholder title="Account" />;
}
