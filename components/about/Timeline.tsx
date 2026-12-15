"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_QUERIES } from "@/lib/gsap";

const MILESTONES = [
  { year: "Day 1", title: "Two people, one laptop", body: "SlaviQ starts as a freelance pair doing brand work for friends' businesses." },
  { year: "Month 6", title: "First growth retainer", body: "A client asks us to stay on after launch. We learn that the real work starts after go-live." },
  { year: "Year 1", title: "Strategy joins the table", body: "We stop taking briefs at face value and start every project with research." },
  { year: "Today", title: "One senior team", body: "Strategists, designers, marketers and developers working as one unit, remote-first." },
  { year: "Next", title: "Your business", body: "The best chapter is usually the one we write with the next client. Could be you." },
];

/** Pinned on desktop: the milestones slide sideways as you scroll down. */
export function Timeline() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MOTION_QUERIES.motion} and ${MOTION_QUERIES.desktop}`, () => {
        const distance = () => track.current!.scrollWidth - window.innerWidth;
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
        <h2 className="display text-huge">How we got here</h2>
        <p className="eyebrow hidden text-mute md:block">The story so far</p>
      </div>
      <div className="mx-gutter mb-14 hidden h-px bg-line md:block">
        <div className="tl-progress h-full origin-left bg-signal" />
      </div>
      <ol ref={track} className="flex flex-col gap-6 px-gutter md:w-max md:flex-row md:gap-8">
        {MILESTONES.map((m) => (
          <li key={m.year} className="flex min-h-[40vh] flex-col justify-between rounded-2xl border border-line bg-ink-2 p-8 md:w-[34vw]">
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
