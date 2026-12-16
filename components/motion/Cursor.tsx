"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { gsap, useGSAP, MOTION_QUERIES } from "@/lib/gsap";

/**
 * Desktop-only cursor: a small dot that tracks 1:1 and a label bubble that
 * grows over anything marked with data-cursor="Label".
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const resetRef = useRef<() => void>(() => {});
  const pathname = usePathname();

  // The hovered link is gone after a navigation, so drop the label bubble.
  useEffect(() => {
    resetRef.current();
  }, [pathname]);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(`${MOTION_QUERIES.motion} and (pointer: fine)`, () => {
      const html = document.documentElement;
      html.classList.add("has-cursor");
      gsap.set([dot.current, bubble.current], { xPercent: -50, yPercent: -50, autoAlpha: 0 });

      const dx = gsap.quickTo(dot.current, "x", { duration: 0.12, ease: "power3" });
      const dy = gsap.quickTo(dot.current, "y", { duration: 0.12, ease: "power3" });
      const bx = gsap.quickTo(bubble.current, "x", { duration: 0.45, ease: "power3" });
      const by = gsap.quickTo(bubble.current, "y", { duration: 0.45, ease: "power3" });

      let active: Element | null = null;

      const onMove = (e: PointerEvent) => {
        dx(e.clientX);
        dy(e.clientY);
        bx(e.clientX);
        by(e.clientY);
        gsap.to(dot.current, { autoAlpha: active ? 0 : 1, duration: 0.2, overwrite: "auto" });

        const target = (e.target as Element).closest?.("[data-cursor]") ?? null;
        if (target === active) return;
        active = target;
        if (target) {
          if (text.current) text.current.textContent = target.getAttribute("data-cursor") ?? "";
          gsap.to(bubble.current, { scale: 1, autoAlpha: 1, duration: 0.4, overwrite: "auto" });
        } else {
          gsap.to(bubble.current, { scale: 0.3, autoAlpha: 0, duration: 0.3, overwrite: "auto" });
        }
      };
      resetRef.current = () => {
        active = null;
        gsap.to(bubble.current, { scale: 0.3, autoAlpha: 0, duration: 0.3, overwrite: "auto" });
      };
      const onLeave = () => gsap.to([dot.current, bubble.current], { autoAlpha: 0, duration: 0.2 });

      window.addEventListener("pointermove", onMove);
      document.addEventListener("pointerleave", onLeave);
      return () => {
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerleave", onLeave);
        html.classList.remove("has-cursor");
        resetRef.current = () => {};
      };
    });
    return () => mm.revert();
  });

  return (
    <>
      <div
        ref={dot}
        aria-hidden="true"
        className="pointer-events-none invisible fixed left-0 top-0 z-[75] size-2.5 rounded-full bg-bone mix-blend-difference"
      />
      <div
        ref={bubble}
        aria-hidden="true"
        className="pointer-events-none invisible fixed left-0 top-0 z-[75] flex size-24 scale-30 items-center justify-center rounded-full bg-signal text-ink"
      >
        <span ref={text} className="eyebrow font-medium" />
      </div>
    </>
  );
}
