import type { ReactNode } from "react";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Reveal } from "@/components/motion/Reveal";

/** Opening block shared by inner pages: giant title and a short intro. */
export function PageHeader({ title, intro }: { title: string; intro?: ReactNode }) {
  return (
    <header className="px-gutter pb-[10vh] pt-[22vh]">
      <SplitReveal as="h1" intro className="display max-w-[14ch] text-giant">
        {title}
      </SplitReveal>
      {intro && (
        <Reveal intro delay={0.35} className="mt-12 max-w-2xl text-lead text-bone/80 md:ml-[33%]">
          {intro}
        </Reveal>
      )}
    </header>
  );
}
