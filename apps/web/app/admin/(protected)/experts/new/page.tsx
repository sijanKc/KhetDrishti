import { Suspense } from "react";
import type { Metadata } from "next";
import {
  ExpertAccountsLoading,
  NewExpertForm,
} from "@/components/admin/ExpertAccounts";
import { requireAdminUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Create expert account — KhetDrishti Admin",
};

async function NewExpertContent() {
  await requireAdminUser();
  return <NewExpertForm />;
}

export default function NewExpertPage() {
  return (
    <Suspense fallback={<ExpertAccountsLoading />}>
      <NewExpertContent />
    </Suspense>
  );
}
