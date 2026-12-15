"use client";

import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { Flip } from "gsap/Flip";
import { CustomEase } from "gsap/CustomEase";

if (typeof window !== "undefined") {
  gsap.registerPlugin(
    useGSAP,
    ScrollTrigger,
    ScrollSmoother,
    SplitText,
    DrawSVGPlugin,
    Flip,
    CustomEase,
  );

  // Brand eases: a long, confident settle and a symmetric curtain move.
  CustomEase.create("slaviq.out", "0.16, 1, 0.3, 1");
  CustomEase.create("slaviq.inOut", "0.76, 0, 0.24, 1");

  gsap.defaults({ ease: "slaviq.out", duration: 1 });
  ScrollTrigger.config({ ignoreMobileResize: true });
}

/** Media-query conditions shared by every gsap.matchMedia() call. */
export const MOTION_QUERIES = {
  motion: "(prefers-reduced-motion: no-preference)",
  reduced: "(prefers-reduced-motion: reduce)",
  desktop: "(min-width: 768px)",
} as const;

export { gsap, useGSAP, ScrollTrigger, ScrollSmoother, SplitText, Flip };
