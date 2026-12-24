import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/dal";
import { listMedia } from "@/lib/admin/queries";
import { PageHeader, PageSkeleton } from "@/components/admin/ui";
import { BackLink } from "@/components/admin/BackLink";
import { ProjectForm } from "@/components/admin/work/ProjectForm";

export const metadata: Metadata = { title: "New project" };

export default function NewProjectPage() {
  return (
    <>
      <PageHeader back={<BackLink href="/admin/work">Work</BackLink>} title="New project" description="Saved as a draft until you publish it." />
      <Suspense fallback={<PageSkeleton />}>
        <NewProject />
      </Suspense>
    </>
  );
}

async function NewProject() {
  const user = await requireUser();
  const media = await listMedia();
  return (
    <ProjectForm
      id={null}
      canDelete={user.role === "admin"}
      media={media}
      initial={{
        slug: "",
        client: "",
        title: "",
        year: String(new Date().getFullYear()),
        services: [],
        summary: "",
        challenge: "",
        approach: [{ text: "" }],
        results: [{ value: "", label: "" }],
        coverMediaId: "",
        externalUrl: "",
        galleryMediaIds: [],
        published: false,
      }}
    />
  );
}
