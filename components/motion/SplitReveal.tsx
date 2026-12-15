"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, useGSAP, SplitText, MOTION_QUERIES } from "@/lib/gsap";
import { onIntroGateOpen } from "@/lib/intro";

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  /** "lines" rises each line out of a mask; "words" staggers word by word. */
  type?: "lines" | "words" | "chars";
  /** Entrance animation: waits for the preloader / page curtain instead of scroll. */
  intro?: boolean;
  delay?: number;
  stagger?: number;
};

/** Text that rises line by line out of masked slots. */
export function SplitReveal({
  as: Tag = "div",
  children,
  className,
  type = "lines",
  intro = false,
  delay = 0,
  stagger,
}: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();

      mm.add(MOTION_QUERIES.reduced, () => {
        gsap.set(el, { autoAlpha: 1 });
      });

      mm.add(MOTION_QUERIES.motion, () => {
        let split: SplitText | undefined;
        let cancelGate = () => {};

        const start = () => {
          split = SplitText.create(el, {
            type: type === "lines" ? "lines" : `lines,${type}`,
            mask: "lines",
            autoSplit: true,
            aria: "auto",
            onSplit(self) {
              gsap.set(el, { autoAlpha: 1 });
              const targets = type === "lines" ? self.lines : type === "words" ? self.words : self.chars;
              return gsap.from(targets, {
                yPercent: 115,
                rotate: type === "lines" ? 2 : 0,
                duration: 1.2,
                stagger: stagger ?? (type === "lines" ? 0.09 : type === "words" ? 0.04 : 0.02),
                delay,
                scrollTrigger: intro ? undefined : { trigger: el, start: "top 88%", once: true },
              });
            },
          });
        };

        document.fonts.ready.then(() => {
          if (intro) cancelGate = onIntroGateOpen(start);
          else start();
        });

        return () => {
          cancelGate();
          split?.revert();
        };
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} data-reveal className={className}>
      {children}
    </Tag>
  );
}
