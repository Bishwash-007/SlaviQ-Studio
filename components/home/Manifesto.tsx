"use client";

import { useRef } from "react";
import { gsap, useGSAP, SplitText, MOTION_QUERIES } from "@/lib/gsap";

/** Words light up from dim to full as the paragraph scrolls through. */
export function Manifesto() {
  const root = useRef<HTMLElement>(null);
  const text = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_QUERIES.motion, () => {
        const split = SplitText.create(text.current, {
          type: "words",
          autoSplit: true,
          onSplit(self) {
            return gsap.fromTo(
              self.words,
              { opacity: 0.14 },
              {
                opacity: 1,
                stagger: 0.1,
                ease: "none",
                scrollTrigger: { trigger: text.current, start: "top 78%", end: "bottom 45%", scrub: true },
              },
            );
          },
        });
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="grid gap-10 px-gutter py-[22vh] md:grid-cols-12">
      <p className="eyebrow text-mute md:col-span-3">What we believe</p>
      <p ref={text} className="display text-big leading-[1.02] md:col-span-9">
        Most businesses don&apos;t need more noise. They need a sharper story, a brand people{" "}
        <span className="text-signal">remember</span> and marketing that pays for itself. We build all
        three, then stay to make them <span className="text-signal">grow</span>.
      </p>
    </section>
  );
}
