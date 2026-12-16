import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/dal";
import { PageHeader, PageSkeleton } from "@/components/admin/ui";
import { BackLink } from "@/components/admin/BackLink";
import { ServiceForm } from "@/components/admin/services/ServiceForm";

export const metadata: Metadata = { title: "New service" };

export default function NewServicePage() {
  return (
    <>
      <PageHeader back={<BackLink href="/admin/services">Services</BackLink>} title="New service" />
      <Suspense fallback={<PageSkeleton />}>
        <NewService />
      </Suspense>
    </>
  );
}

async function NewService() {
  const user = await requireUser();
  return (
    <ServiceForm id={null} canDelete={user.role === "admin"} initial={{ slug: "", title: "", short: "", body: "", deliverables: [{ text: "" }] }} />
  );
}
