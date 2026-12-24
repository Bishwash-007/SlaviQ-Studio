"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_QUERIES } from "@/lib/gsap";
import type { SiteSettings } from "@/lib/validation/admin/site";

export function Timeline({ heading, label, items }: SiteSettings["aboutTimeline"]) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MOTION_QUERIES.motion} and ${MOTION_QUERIES.desktop}`, () => {
        // Never negative: with only a few cards the track can be narrower than the screen.
        const distance = () => Math.max(0, track.current!.scrollWidth - window.innerWidth);
        gsap.to(track.current, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
        gsap.fromTo(".tl-progress", { scaleX: 0 }, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: () => `+=${distance()}`, scrub: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative flex min-h-svh flex-col justify-center overflow-hidden py-24">
      <div className="mb-14 flex items-end justify-between px-gutter">
        <h2 className="display text-huge">{heading}</h2>
        <p className="eyebrow hidden text-mute md:block">{label}</p>
      </div>
      <div className="mx-gutter mb-14 hidden h-px bg-line md:block">
        <div className="tl-progress h-full origin-left bg-signal" />
      </div>
      <ol ref={track} className="flex flex-col gap-6 px-gutter md:w-max md:flex-row md:gap-8">
        {items.map((m, i) => (
          <li key={i} className="flex min-h-[40vh] flex-col justify-between rounded-2xl border border-line bg-ink-2 p-8 md:w-[34vw]">
            <span className="eyebrow text-signal">{m.year}</span>
            <div>
              <h3 className="display text-big">{m.title}</h3>
              <p className="mt-4 max-w-sm text-bone/70">{m.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
