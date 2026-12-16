import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/dal";
import { PageHeader, PageSkeleton } from "@/components/admin/ui";
import { NameForm, PasswordForm } from "@/components/admin/profile/ProfileForms";

export const metadata: Metadata = { title: "Your profile" };

export default function ProfilePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Profile />
    </Suspense>
  );
}

async function Profile() {
  const user = await requireUser();
  return (
    <>
      <PageHeader
        title="Your profile"
        description={
          <>
            Signed in as {user.email} · <span className="capitalize">{user.role}</span>
          </>
        }
      />
      <div className="grid max-w-2xl gap-3">
        <NameForm name={user.name} />
        <PasswordForm />
      </div>
    </>
  );
}
