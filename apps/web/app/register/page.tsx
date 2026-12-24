import type { Metadata } from "next";
import { PublicFooter } from "@/components/PublicFooter";
import { PublicHeader } from "@/components/PublicHeader";
import { RegisterForm } from "@/components/RegisterForm";

export const metadata: Metadata = {
  title: "Farmer Registration — KhetDrishti (खेतदृष्टि)",
  description:
    "Create a farmer account on KhetDrishti to access crop disease diagnosis and fertilizer advice.",
};

// Farmer registration page reusing the main Header, Footer, and language provider.
export default function RegisterPage() {
  return (
    <div className="flex min-h-screen flex-col bg-mint-soft/45">
      <PublicHeader />
      <main className="flex-1">
        <RegisterForm />
      </main>
      <PublicFooter />
    </div>
  );
}
