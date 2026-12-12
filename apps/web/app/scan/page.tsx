import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/PlaceholderPage";

export const metadata: Metadata = {
  title: "Crop Scan (Coming Soon) — KhetDrishti",
};

export default function ScanPage() {
  return <PlaceholderPage variant="scan" />;
}
