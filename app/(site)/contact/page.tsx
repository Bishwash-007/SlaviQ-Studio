import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/content";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Reveal } from "@/components/motion/Reveal";
import { ContactForm } from "@/components/contact/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description: "Tell us about your idea and where you want to take it. We reply within two working days.",
};

export default async function ContactPage() {
  const { contact } = await getSiteSettings();
  return (
    <section className="grid gap-16 px-gutter pb-[14vh] pt-[22vh] lg:grid-cols-12">
      <div className="lg:col-span-5">
        <SplitReveal as="h1" intro className="display text-huge">
          Let&apos;s make something.
        </SplitReveal>
        <Reveal intro delay={0.35} className="mt-10 max-w-md space-y-8 text-bone/80">
          <p className="text-lead">
            Tell us about your idea and where you want to take it. We read every brief and reply within
            two working days.
          </p>
          <div>
            <p className="eyebrow mb-2 text-mute">Prefer email?</p>
            <a href={`mailto:${contact.email}`} className="text-lead underline decoration-line underline-offset-8 hover:decoration-signal">
              {contact.email}
            </a>
          </div>
        </Reveal>
      </div>
      <Reveal intro delay={0.5} className="lg:col-span-6 lg:col-start-7 lg:pt-4">
        <ContactForm email={contact.email} />
      </Reveal>
    </section>
  );
}
