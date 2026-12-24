import type { Metadata } from "next";
import { Disclaimer } from "@/components/Disclaimer";
import { PublicFooter } from "@/components/PublicFooter";
import { PublicHeader } from "@/components/PublicHeader";
import { ScanWorkspace } from "@/components/scan/ScanWorkspace";

export const metadata: Metadata = {
  title: "Crop Scan — KhetDrishti (खेतदृष्टि)",
  description:
    "Upload a leaf photo of potato, tomato, or maize to check for possible crop diseases.",
};

// Leaf photo scan page matching the KhetDrishti landing, login, and register styling.
export default function ScanPage() {
  return (
    <div className="flex min-h-screen flex-col bg-mint-soft/45">
      <PublicHeader />
      <main className="flex-1">
        <ScanWorkspace />
        <Disclaimer />
      </main>
      <PublicFooter />
    </div>
  );
}
