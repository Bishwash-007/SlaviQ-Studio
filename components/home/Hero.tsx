"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_QUERIES } from "@/lib/gsap";
import { onIntroGateOpen } from "@/lib/intro";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Reveal } from "@/components/motion/Reveal";
import { Magnetic } from "@/components/motion/Magnetic";
import { TransitionLink } from "@/components/motion/Transition";
import { QTail } from "@/components/ui/QTail";

const LINES = ["We grow brands", "that refuse", "to stay small."];

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_QUERIES.motion, () => {
        // Q tail underlines "small" once the headline has landed.
        const path = root.current!.querySelector(".hero-tail path");
        gsap.set(path, { drawSVG: "0%" });
        const cancel = onIntroGateOpen(() => {
          gsap.to(path, { drawSVG: "100%", duration: 1.4, delay: 0.9, ease: "power3.inOut" });
        });

        // On scroll the lines drift apart, alternating direction.
        gsap.utils.toArray<HTMLElement>(".hero-line").forEach((line, i) => {
          gsap.to(line, {
            xPercent: i % 2 === 0 ? -8 : 8,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
          });
        });
        return cancel;
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative flex min-h-svh flex-col justify-between px-gutter pb-8 pt-28 md:pt-32">
      <Reveal intro stagger={0.08} y={16} className="flex flex-wrap justify-between gap-3 text-mute">
        <span className="eyebrow">Independent growth agency</span>
        <span className="eyebrow hidden sm:block">Strategy · Branding · Marketing · Digital</span>
        <span className="eyebrow">Est. 2026</span>
      </Reveal>

      <h1 className="display my-12 text-giant md:my-0" aria-label={LINES.join(" ")}>
        {LINES.map((line, i) => (
          <span
            key={line}
            aria-hidden="true"
            className={`hero-line block ${i === 1 ? "md:pl-[14vw]" : ""} ${i === 2 ? "relative w-fit" : ""}`}
          >
            <SplitReveal as="span" intro delay={0.12 * i} className="block">
              {i === 2 ? (
                <>
                  to stay <em className="not-italic text-signal">small.</em>
                </>
              ) : (
                line
              )}
            </SplitReveal>
            {i === 2 && (
              <QTail
                strokeWidth={5}
                className="hero-tail pointer-events-none absolute right-[2%] top-[84%] w-[50%] text-signal"
              />
            )}
          </span>
        ))}
      </h1>

      <div className="grid items-end gap-8 md:grid-cols-12">
        <Reveal intro delay={0.5} className="max-w-md text-lead text-bone/80 md:col-span-5">
          <p>
            Strategy, branding and marketing for businesses ready for their next size up. One senior
            team, from first insight to measurable growth.
          </p>
        </Reveal>
        <Reveal intro delay={0.65} className="flex items-center gap-6 md:col-span-7 md:justify-end">
          <Magnetic>
            <TransitionLink
              href="/contact"
              data-cursor="Hello"
              className="group inline-flex items-center gap-3 rounded-full bg-signal px-7 py-4 font-medium text-ink"
            >
              Start a project
              <span aria-hidden="true" className="transition-transform duration-500 ease-out-expo group-hover:translate-x-1">
                →
              </span>
            </TransitionLink>
          </Magnetic>
          <TransitionLink href="/work" className="eyebrow underline decoration-line underline-offset-8 hover:decoration-bone">
            See the work
          </TransitionLink>
        </Reveal>
      </div>
    </section>
  );
}
