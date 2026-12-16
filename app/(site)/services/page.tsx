import type { Metadata } from "next";
import { getServices, getSiteSettings } from "@/lib/content";
import { PageHeader } from "@/components/ui/PageHeader";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Reveal } from "@/components/motion/Reveal";
import { Clients } from "@/components/home/Clients";

export const metadata: Metadata = {
  title: "Services",
  description: "Strategy, branding, marketing and digital — four disciplines run by one senior team.",
};

export default async function ServicesPage() {
  const [services, { clients }] = await Promise.all([getServices(), getSiteSettings()]);
  return (
    <>
      <PageHeader
        title="Everything it takes to grow."
        intro="Most agencies do one part and hand you to the next. We keep strategy, brand, marketing and digital under one roof, so nothing gets lost between them."
      />

      <div className="px-gutter">
        {services.map((s) => (
          <section
            key={s.slug}
            id={s.slug}
            className="grid scroll-mt-24 gap-8 border-t border-line py-[12vh] md:grid-cols-12"
          >
            <div className="md:col-span-6">
              <SplitReveal as="h2" className="display text-huge">
                {s.title}
              </SplitReveal>
              <Reveal className="mt-6 text-lead text-bone/80">
                <p>{s.short}</p>
              </Reveal>
            </div>
            <div className="md:col-span-5 md:col-start-8">
              <Reveal>
                <p className="text-bone/70">{s.body}</p>
              </Reveal>
              <Reveal as="ul" stagger={0.06} y={16} className="mt-10 border-t border-line">
                {s.deliverables.map((d) => (
                  <li key={d} className="border-b border-line py-4">
                    <span className="text-lg">{d}</span>
                  </li>
                ))}
              </Reveal>
            </div>
          </section>
        ))}
      </div>

      <Clients clients={clients} />
    </>
  );
}
