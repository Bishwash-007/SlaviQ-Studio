import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/admin/auth/AuthShell";
import { ResetForm } from "@/components/admin/auth/ResetForm";

export const metadata: Metadata = { title: "Set your password", robots: { index: false, follow: false } };

export default function ResetPasswordPage() {
  return (
    <AuthShell title="Set your password" description="Choose a password for your SlaviQ admin account.">
      <Suspense>
        <ResetForm />
      </Suspense>
    </AuthShell>
  );
}
