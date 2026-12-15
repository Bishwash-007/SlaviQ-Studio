"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, useGSAP, MOTION_QUERIES } from "@/lib/gsap";
import { onIntroGateOpen } from "@/lib/intro";

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  /** Animate the direct children in sequence instead of the wrapper. */
  stagger?: number;
  y?: number;
  intro?: boolean;
  delay?: number;
};

/** Fades and lifts a block (or its children) into place as it scrolls in. */
export function Reveal({ as: Tag = "div", children, className, stagger, y = 40, intro, delay = 0 }: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current!;
      const targets = stagger ? Array.from(el.children) : el;
      const mm = gsap.matchMedia();
      mm.add(MOTION_QUERIES.reduced, () => gsap.set(el, { autoAlpha: 1 }));
      mm.add(MOTION_QUERIES.motion, () => {
        gsap.set(el, { autoAlpha: 1 });
        const tween = gsap.from(targets, {
          y,
          autoAlpha: 0,
          duration: 1.1,
          delay,
          stagger: stagger ?? 0,
          paused: intro,
          scrollTrigger: intro ? undefined : { trigger: el, start: "top 90%", once: true },
        });
        if (intro) return onIntroGateOpen(() => tween.play());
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
