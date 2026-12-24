import type { Metadata } from "next";
import Image from "next/image";
import { PageHeader } from "@/components/ui/PageHeader";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Reveal } from "@/components/motion/Reveal";
import { Parallax } from "@/components/motion/Parallax";
import { Timeline } from "@/components/about/Timeline";
import { People } from "@/components/about/People";
import { Results } from "@/components/home/Results";
import { getAbout } from "@/lib/content";

export const metadata: Metadata = {
  title: "About",
  description: "An independent creative studio turning ambitious ideas into distinctive brands and digital experiences.",
};

export default async function AboutPage() {
  const { intro, values, team, people, timeline, stats } = await getAbout();
  return (
    <>
      <PageHeader title={intro.title} intro={intro.intro} />

      <Parallax className="relative mx-gutter aspect-[16/9] overflow-hidden rounded-2xl bg-ink-3">
        <Image src={intro.image.url} alt={intro.image.alt} fill sizes="100vw" className="object-cover" />
      </Parallax>

      <section className="grid gap-10 px-gutter py-[16vh] md:grid-cols-12">
        <p className="eyebrow text-mute md:col-span-3">{values.label}</p>
        <Reveal as="ul" stagger={0.08} className="grid gap-x-10 gap-y-14 md:col-span-9 md:grid-cols-2">
          {values.items.map((v, i) => (
            <li key={i} className="border-t border-line pt-6">
              <h2 className="display text-big">{v.title}</h2>
              <p className="mt-4 max-w-md text-bone/70">{v.body}</p>
            </li>
          ))}
        </Reveal>
      </section>

      <section className="grid items-center gap-12 border-t border-line px-gutter py-[16vh] md:grid-cols-12">
        <div className="md:col-span-6">
          <p className="eyebrow mb-8 text-mute">{team.label}</p>
          <SplitReveal as="h2" className="display text-huge">
            {team.heading}
          </SplitReveal>
          <Reveal as="ul" stagger={0.05} y={12} className="mt-10 flex flex-wrap gap-2">
            {team.roles.map((r, i) => (
              <li key={i} className="rounded-full border border-line px-4 py-2 text-bone/80">
                {r}
              </li>
            ))}
          </Reveal>
        </div>
        <Parallax className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-ink-3 md:col-span-5 md:col-start-8">
          <Image src={team.image.url} alt={team.image.alt} fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
        </Parallax>
      </section>

      <People {...people} />
      <Timeline {...timeline} />
      <Results stats={stats} />
    </>
  );
}
