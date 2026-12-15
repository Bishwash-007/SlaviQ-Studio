"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, ScrollSmoother, MOTION_QUERIES } from "@/lib/gsap";

/**
 * Wraps the scrolling page in ScrollSmoother. Fixed UI (nav, cursor,
 * transition curtain) must render outside this component, because the
 * smoothed content is moved with transforms.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(`${MOTION_QUERIES.motion} and (pointer: fine)`, () => {
      const smoother = ScrollSmoother.create({
        wrapper: wrapper.current!,
        content: content.current!,
        smooth: 1.1,
        effects: true,
      });
      document.documentElement.classList.add("has-smoother");
      return () => {
        smoother.kill();
        document.documentElement.classList.remove("has-smoother");
      };
    });
    return () => mm.revert();
  });

  return (
    <div ref={wrapper} id="smooth-wrapper">
      <div ref={content} id="smooth-content">
        {children}
      </div>
    </div>
  );
}

/** Scrolls to the top, through ScrollSmoother when it is running. */
export function scrollToTop() {
  const smoother = ScrollSmoother.get();
  if (smoother) smoother.scrollTop(0);
  else window.scrollTo(0, 0);
}
