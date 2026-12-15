"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, MOTION_QUERIES } from "@/lib/gsap";

/**
 * Clips its content and drifts the inner layer against the scroll, so images
 * read as windows rather than stickers.
 */
export function Parallax({ children, className = "", amount = 12 }: { children: ReactNode; className?: string; amount?: number }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_QUERIES.motion, () => {
        gsap.fromTo(
          ".px-inner",
          { yPercent: -amount / 2, scale: 1 + amount / 100 },
          {
            yPercent: amount / 2,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
        gsap.from(root.current, { clipPath: "inset(12% 6% 12% 6% round 1rem)", duration: 1.4, ease: "slaviq.inOut", scrollTrigger: { trigger: root.current, start: "top 85%", once: true } });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className={className}>
      <div className="px-inner absolute inset-0">{children}</div>
    </div>
  );
}
