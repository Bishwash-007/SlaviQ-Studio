import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { requireUser } from "@/lib/dal";
import { getServiceById } from "@/lib/admin/queries";
import { PageHeader, PageSkeleton } from "@/components/admin/ui";
import { BackLink } from "@/components/admin/BackLink";
import { ServiceForm } from "@/components/admin/services/ServiceForm";

export const metadata: Metadata = { title: "Edit service" };

export default function EditServicePage({ params }: PageProps<"/admin/services/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditService params={params} />
    </Suspense>
  );
}

async function EditService({ params }: Pick<PageProps<"/admin/services/[id]">, "params">) {
  const user = await requireUser();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const s = await getServiceById(id);
  if (!s) notFound();
  return (
    <>
      <PageHeader back={<BackLink href="/admin/services">Services</BackLink>} title={s.title} description={s.short} />
      <ServiceForm
        id={s.id}
        canDelete={user.role === "admin"}
        initial={{ slug: s.slug, title: s.title, short: s.short, body: s.body, deliverables: s.deliverables.map((text) => ({ text })) }}
      />
    </>
  );
}
