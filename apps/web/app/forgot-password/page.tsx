import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot password — KhetDrishti (खेतदृष्टि)",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
