import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/admin/auth/AuthShell";
import { LoginForm } from "@/components/admin/auth/LoginForm";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <AuthShell title="Sign in" description="SlaviQ Studio admin">
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
