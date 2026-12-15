"use client";

import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_QUERIES } from "@/lib/gsap";
import { services } from "@/content/services";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { TransitionLink } from "@/components/motion/Transition";

/** Service cards that pin and stack; each one settles back as the next arrives. */
export function ServicesStack() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MOTION_QUERIES.motion} and ${MOTION_QUERIES.desktop}`, () => {
        // CSS sticky can't work inside ScrollSmoother's transformed content,
        // so the stack is pinned with ScrollTrigger instead.
        const cards = gsap.utils.toArray<HTMLElement>(".svc-card");
        const last = cards[cards.length - 1];
        const offset = (i: number) => window.innerHeight * 0.12 + i * 28;
        cards.forEach((card, i) => {
          const next = cards[i + 1];
          if (!next) return;
          ScrollTrigger.create({
            trigger: card,
            start: () => `top ${offset(i)}px`,
            endTrigger: last,
            end: () => `top ${offset(cards.length - 1)}px`,
            pin: true,
            pinSpacing: false,
            invalidateOnRefresh: true,
          });
          gsap.to(card.firstElementChild, {
            scale: 0.92,
            ease: "none",
            scrollTrigger: {
              trigger: next,
              start: "top bottom",
              end: () => `top ${offset(i + 1)}px`,
              scrub: true,
            },
          });
          gsap.to(card.querySelector(".svc-shade"), {
            opacity: 0.6,
            ease: "none",
            scrollTrigger: { trigger: next, start: "top bottom", end: () => `top ${offset(i + 1)}px`, scrub: true },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="px-gutter pb-[16vh]">
      <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
        <SplitReveal as="h2" className="display text-huge">
          What we do
        </SplitReveal>
        <p className="eyebrow text-mute">Four disciplines, one team</p>
      </div>

      <ol className="space-y-6 md:space-y-0">
        {services.map((s) => (
          <li
            key={s.slug}
            className="svc-card relative origin-top"
          >
            <div className="relative grid min-h-[68vh] origin-top overflow-hidden rounded-[2rem] border border-line bg-ink-2 p-7 md:mb-[8vh] md:grid-cols-12 md:p-12">
              <div className="flex flex-col justify-between gap-10 md:col-span-10 md:col-start-3">
                <div>
                  <h3 className="display text-giant">{s.title}</h3>
                  <p className="mt-4 text-lead text-bone/80">{s.short}</p>
                </div>
                <div className="grid gap-8 md:grid-cols-2">
                  <p className="max-w-md text-bone/70">{s.body}</p>
                  <ul className="flex flex-wrap content-start gap-2">
                    {s.deliverables.map((d) => (
                      <li key={d} className="rounded-full border border-line px-3.5 py-1.5 text-sm text-bone/80">
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>
                <TransitionLink
                  href={`/services#${s.slug}`}
                  className="eyebrow w-fit underline decoration-line underline-offset-8 hover:decoration-signal"
                >
                  More on {s.title.toLowerCase()}
                </TransitionLink>
              </div>
              <div className="svc-shade pointer-events-none absolute inset-0 bg-ink opacity-0" />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
