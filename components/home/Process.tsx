"use client";

import { useRef, type CSSProperties } from "react";
import { gsap, useGSAP, MOTION_QUERIES } from "@/lib/gsap";
import type { SiteSettings } from "@/lib/validation/admin/site";
import { Q_TAIL_PATH } from "@/components/ui/QTail";

/**
 * Pinned on desktop: the Q tail grows across the section as you scroll and
 * each step lights up when the line reaches it.
 */
export function Process({ steps }: { steps: SiteSettings["steps"] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MOTION_QUERIES.motion} and ${MOTION_QUERIES.desktop}`, () => {
        const items = gsap.utils.toArray<HTMLElement>(".pr-step");
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root.current, start: "top top", end: "+=220%", pin: true, scrub: 0.6 },
        });
        tl.fromTo(".pr-line", { drawSVG: "0%" }, { drawSVG: "100%", duration: items.length }, 0);
        items.forEach((step, i) => {
          tl.fromTo(step, { opacity: 0.18 }, { opacity: 1, duration: 0.4 }, i + 0.2);
          tl.fromTo(step.querySelector(".pr-num"), { color: "var(--color-bone)" }, { color: "var(--color-signal)", duration: 0.2 }, i + 0.2);
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative flex min-h-svh flex-col justify-center overflow-hidden px-gutter py-24">
      <div className="mb-12 flex flex-wrap items-end justify-between gap-6 md:mb-20">
        <h2 className="display text-huge">Our approach</h2>
        <p className="eyebrow text-mute">How we work</p>
      </div>

      <svg
        viewBox="0 0 220 62"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none -mt-6 mb-6 hidden h-[16vh] w-full overflow-visible text-signal md:block"
      >
        <path className="pr-line" d={Q_TAIL_PATH} stroke="currentColor" strokeWidth="2.5"
          vectorEffect="non-scaling-stroke" strokeLinecap="round" />
      </svg>

      <ol
        className="relative grid gap-10 md:grid-cols-[repeat(var(--steps),minmax(0,1fr))] md:gap-8"
        style={{ "--steps": steps.length } as CSSProperties}
      >
        {steps.map((p) => (
          <li key={p.step} className="pr-step border-t border-line pt-6">
            <h3 className="pr-num display text-big">{p.step}</h3>
            <p className="mt-4 max-w-xs text-bone/70">{p.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
