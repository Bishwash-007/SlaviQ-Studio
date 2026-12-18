import type { Metadata } from "next";
import { getProjects } from "@/lib/content";
import { PageHeader } from "@/components/ui/PageHeader";
import { WorkGrid } from "@/components/work/WorkGrid";

export const metadata: Metadata = {
  title: "Work",
  description: "Brands and digital experiences designed by SlaviQ Studio.",
};

export default async function WorkPage() {
  const projects = await getProjects();
  return (
    <>
      <PageHeader
        title="Proof, not promises."
        intro="A selection of brands we've helped stand out. Every one started with an ambitious idea and a refusal to blend in."
      />
      <WorkGrid projects={projects} />
    </>
  );
}
