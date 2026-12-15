import type { ReactNode } from "react";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Reveal } from "@/components/motion/Reveal";

/** Opening block shared by inner pages: label, giant title, short intro. */
export function PageHeader({ label, title, intro }: { label: string; title: string; intro?: ReactNode }) {
  return (
    <header className="px-gutter pb-[10vh] pt-[22vh]">
      <Reveal intro y={12}>
        <p className="eyebrow mb-8 text-mute">{label}</p>
      </Reveal>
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
