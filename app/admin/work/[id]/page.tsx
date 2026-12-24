import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { requireUser } from "@/lib/dal";
import { getProjectById, listMedia } from "@/lib/admin/queries";
import { PageHeader, PageSkeleton } from "@/components/admin/ui";
import { BackLink } from "@/components/admin/BackLink";
import { ProjectForm } from "@/components/admin/work/ProjectForm";
import { PROJECT_SERVICES } from "@/lib/validation/admin/project";

export const metadata: Metadata = { title: "Edit project" };

export default function EditProjectPage({ params }: PageProps<"/admin/work/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditProject params={params} />
    </Suspense>
  );
}

async function EditProject({ params }: Pick<PageProps<"/admin/work/[id]">, "params">) {
  const user = await requireUser();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const [p, media] = await Promise.all([getProjectById(id), listMedia()]);
  if (!p) notFound();
  return (
    <>
      <PageHeader back={<BackLink href="/admin/work">Work</BackLink>} title={p.client} description={p.title} />
      <ProjectForm
        id={p.id}
        canDelete={user.role === "admin"}
        media={media}
        initial={{
          slug: p.slug,
          client: p.client,
          title: p.title,
          year: p.year,
          services: p.services.filter((s): s is (typeof PROJECT_SERVICES)[number] => (PROJECT_SERVICES as readonly string[]).includes(s)),
          summary: p.summary,
          challenge: p.challenge,
          approach: p.approach.map((text) => ({ text })),
          results: p.results,
          coverMediaId: p.coverMediaId ?? "",
          externalUrl: p.externalUrl ?? "",
          galleryMediaIds: p.galleryMediaIds,
          published: p.published,
        }}
      />
    </>
  );
}
