"use client";

import { useRef } from "react";
import { usePathname } from "next/navigation";
import { gsap, useGSAP, ScrollTrigger, MOTION_QUERIES } from "@/lib/gsap";
import { onIntroGateOpen } from "@/lib/intro";
import type { SiteSettings } from "@/lib/validation/admin/site";
import { cx } from "@/components/admin/ui";

/**
 * Floating "hire us" links (Contra, Fiverr, …), home page only. Fixed UI, so it
 * renders outside ScrollSmoother. Fades in once the intro has played and steps
 * aside while the footer is on screen so it never covers the footer links.
 */
export function HireButtons({ links }: { links: SiteSettings["hireLinks"] }) {
  const pathname = usePathname();
  const show = pathname === "/" && links.length > 0;
  return show ? <HireButtonsView links={links} /> : null;
}

function HireButtonsView({ links }: { links: SiteSettings["hireLinks"] }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const footer = document.querySelector("footer");
      let introDone = false;
      let overFooter = false;
      let instant = false;
      const update = () => {
        const visible = introDone && !overFooter;
        el.inert = !visible;
        if (instant) gsap.set(el, { autoAlpha: visible ? 1 : 0, y: 0 });
        else gsap.to(el, { autoAlpha: visible ? 1 : 0, y: visible ? 0 : 12, duration: 0.5, ease: "slaviq.out", overwrite: true });
      };
      const watchFooter = () =>
        footer &&
        ScrollTrigger.create({
          trigger: footer,
          start: "top bottom",
          onToggle: (self) => {
            overFooter = self.isActive;
            update();
          },
        });

      const mm = gsap.matchMedia();
      mm.add(MOTION_QUERIES.motion, () => {
        instant = false;
        gsap.set(el, { autoAlpha: 0, y: 12 });
        const st = watchFooter();
        const cancel = onIntroGateOpen(() => {
          introDone = true;
          gsap.delayedCall(1.2, update);
        });
        return () => {
          cancel();
          st?.kill();
        };
      });
      mm.add(MOTION_QUERIES.reduced, () => {
        instant = true;
        introDone = true;
        const st = watchFooter();
        update();
        return () => st?.kill();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      className="invisible fixed right-4 z-30 flex flex-col items-end gap-2 md:right-6"
      style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
    >
      {links.map((l, i) => (
        <a
          key={l.href}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="Hire"
          className={cx(
            "group inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium shadow-lg shadow-black/30 transition-colors duration-300",
            i === 0
              ? "bg-signal text-ink hover:bg-bone"
              : "border border-line bg-ink-2/90 text-bone backdrop-blur hover:border-bone/40",
          )}
        >
          {l.label}
          <span aria-hidden="true" className="transition-transform duration-300 ease-out-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
            ↗
          </span>
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      ))}
    </div>
  );
}
