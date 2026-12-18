import type { Metadata } from "next";
import Image from "next/image";
import { PageHeader } from "@/components/ui/PageHeader";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Reveal } from "@/components/motion/Reveal";
import { Parallax } from "@/components/motion/Parallax";
import { Timeline } from "@/components/about/Timeline";
import { Results } from "@/components/home/Results";
import { getSiteSettings } from "@/lib/content";

export const metadata: Metadata = {
  title: "About",
  description: "An independent creative studio turning ambitious ideas into distinctive brands and digital experiences.",
};

const VALUES = [
  { title: "Don't blend in", body: "Safe design is forgettable design. Every brand we touch should be recognizable at a glance." },
  { title: "Ideas with a reason", body: "Creativity backed by strategy. Every choice we make has a why behind it." },
  { title: "Less, but louder", body: "Minimal, purposeful and impactful. If an element doesn't earn its place, it goes." },
  { title: "Details are the work", body: "Attention to every detail, from the first sketch to the final file." },
];

const ROLES = ["Brand identity", "Logo design", "Graphic design", "Print & digital", "Social media design", "Web design"];

export default async function AboutPage() {
  const { stats } = await getSiteSettings();
  return (
    <>
      <PageHeader
        title="Small studio. Big appetite."
        intro="SlaviQ is an independent creative studio. We turn ambitious ideas into distinctive brands and digital experiences: built on strategy, finished with care, designed to stand out."
      />

      <Parallax className="relative mx-gutter aspect-[16/9] overflow-hidden rounded-2xl bg-ink-3">
        <Image src="/about/studio.jpg" alt="The SlaviQ studio desk" fill sizes="100vw" className="object-cover" />
      </Parallax>

      <section className="grid gap-10 px-gutter py-[16vh] md:grid-cols-12">
        <p className="eyebrow text-mute md:col-span-3">What we value</p>
        <Reveal as="ul" stagger={0.08} className="grid gap-x-10 gap-y-14 md:col-span-9 md:grid-cols-2">
          {VALUES.map((v) => (
            <li key={v.title} className="border-t border-line pt-6">
              <h2 className="display text-big">{v.title}</h2>
              <p className="mt-4 max-w-md text-bone/70">{v.body}</p>
            </li>
          ))}
        </Reveal>
      </section>

      <section className="grid items-center gap-12 border-t border-line px-gutter py-[16vh] md:grid-cols-12">
        <div className="md:col-span-6">
          <p className="eyebrow mb-8 text-mute">Who you&apos;ll work with</p>
          <SplitReveal as="h2" className="display text-huge">
            One studio. Every skill your brand needs.
          </SplitReveal>
          <Reveal as="ul" stagger={0.05} y={12} className="mt-10 flex flex-wrap gap-2">
            {ROLES.map((r) => (
              <li key={r} className="rounded-full border border-line px-4 py-2 text-bone/80">
                {r}
              </li>
            ))}
          </Reveal>
        </div>
        <Parallax className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-ink-3 md:col-span-5 md:col-start-8">
          <Image src="/about/team.jpg" alt="A SlaviQ team member at work" fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
        </Parallax>
      </section>

      <Timeline />
      <Results stats={stats} />
    </>
  );
}
