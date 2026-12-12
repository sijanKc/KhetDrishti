import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Login — KhetDrishti (खेतदृष्टि)",
  description: "Sign in to KhetDrishti with your registered phone number.",
};

// Unified login page matching the KhetDrishti landing page and registration design.
export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-mint-soft/45">
      <Header />
      <main className="flex-1">
        <LoginForm />
      </main>
      <Footer />
    </div>
  );
}
