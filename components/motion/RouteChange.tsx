"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { ScrollSmoother, ScrollTrigger } from "@/lib/gsap";

/**
 * Keeps scrolling consistent across client navigations. Link clicks jump the
 * smoothed scroll straight to the top (instead of gliding up from the old
 * position); back/forward keep their restored position. Then every
 * ScrollTrigger re-measures against the new page.
 */
export function RouteChange() {
  const pathname = usePathname();
  const fromHistory = useRef(false);

  useEffect(() => {
    const onPop = () => {
      fromHistory.current = true;
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    const smoother = ScrollSmoother.get();
    if (smoother && !fromHistory.current) smoother.scrollTo(0, false);
    fromHistory.current = false;
    ScrollTrigger.refresh();
  }, [pathname]);

  return null;
}
