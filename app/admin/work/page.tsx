import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/dal";
import { listProjects } from "@/lib/admin/queries";
import { EmptyState, PageHeader, Panel, Skeleton, buttonClass } from "@/components/admin/ui";
import { Icon } from "@/components/admin/icons";
import { ProjectList } from "@/components/admin/work/ProjectList";

export const metadata: Metadata = { title: "Work" };

export default function WorkPage() {
  return (
    <>
      <PageHeader
        title="Work"
        description="Case studies on the site. Drag to reorder; only published projects are public."
        actions={
          <Link href="/admin/work/new" className={buttonClass("primary")}>
            <Icon name="plus" width={16} height={16} /> New project
          </Link>
        }
      />
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <Projects />
      </Suspense>
    </>
  );
}

async function Projects() {
  await requireUser();
  const rows = await listProjects();
  return (
    <Panel>
      {rows.length ? <ProjectList rows={rows} /> : <EmptyState title="No projects yet">Create your first case study.</EmptyState>}
    </Panel>
  );
}
