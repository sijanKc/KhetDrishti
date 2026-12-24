import type { Metadata } from "next";
import { ExpertLoginPageContent } from "@/components/ExpertLoginForm";

export const metadata: Metadata = {
  title: "KhetDrishti Expert Login / विज्ञ लगइन",
  robots: { index: false, follow: false },
};

export default function ExpertLoginPage() {
  return <ExpertLoginPageContent />;
}
