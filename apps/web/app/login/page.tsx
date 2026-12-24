import { Suspense } from "react";
import type { Metadata } from "next";
import { PublicFooter } from "@/components/PublicFooter";
import { PublicHeader } from "@/components/PublicHeader";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Login — KhetDrishti (खेतदृष्टि)",
  description: "Sign in to KhetDrishti with your registered phone number.",
};

// Unified login page matching the KhetDrishti landing page and registration design.
export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-mint-soft/45">
      <PublicHeader />
      <main className="flex-1">
        <Suspense fallback={<div className="py-20" />}>
          <LoginForm />
        </Suspense>
      </main>
      <PublicFooter />
    </div>
  );
}
