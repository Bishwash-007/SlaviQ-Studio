import type { Metadata } from "next";
import { projects } from "@/content/work";
import { PageHeader } from "@/components/ui/PageHeader";
import { WorkGrid } from "@/components/work/WorkGrid";

export const metadata: Metadata = {
  title: "Work",
  description: "Growth stories from brands we have repositioned, rebuilt and relaunched.",
};

export default function WorkPage() {
  return (
    <>
      <PageHeader
        title="Proof, not promises."
        intro="A selection of businesses we've helped get bigger. Every one of them started with a brief that said 'we know we're better than this'."
      />
      <WorkGrid projects={projects} />
    </>
  );
}
