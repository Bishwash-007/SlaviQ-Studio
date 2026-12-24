"use client";

import Image from "next/image";
import { useRef } from "react";
import { usePathname } from "next/navigation";
import { gsap, useGSAP, ScrollTrigger, MOTION_QUERIES } from "@/lib/gsap";
import { onIntroGateOpen } from "@/lib/intro";
import type { SiteSettings } from "@/lib/validation/admin/site";

/**
 * Floating round "hire us" logo buttons (Contra, Fiverr, …) in a row, home page only. Fixed UI, so it
 * renders outside ScrollSmoother. Fades in once the intro has played and steps
 * aside while the footer is on screen so it never covers the footer links.
 */
export function HireButtons({ links }: { links: SiteSettings["hireLinks"] }) {
  const pathname = usePathname();
  const show = pathname === "/" && links.length > 0;
  return show ? <HireButtonsView links={links} /> : null;
}

function HireButtonsView({ links }: { links: SiteSettings["hireLinks"] }) {
  const root = useRef<HTMLElement>(null);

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
    <nav
      ref={root}
      aria-label="Hire us"
      className="invisible fixed right-4 z-30 flex flex-col items-center gap-2.5 md:right-6"
      style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
    >
      <p
        aria-hidden="true"
        className="eyebrow rounded-full border border-line bg-ink-2/90 px-3.5 py-1.5 text-bone shadow-lg shadow-black/40 backdrop-blur"
      >
        Hire us
      </p>
      <div className="flex items-center gap-3">
        {links.map((l) => (
          <a
            key={l.href}
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="Hire"
            aria-label={`${l.label} (opens in a new tab)`}
            title={l.label}
            className="relative grid size-12 place-items-center rounded-full shadow-lg shadow-black/40 transition-transform duration-300 ease-out-expo hover:-translate-y-1 focus-visible:-translate-y-1 md:size-14"
          >
            <BrandMark href={l.href} />
          </a>
        ))}
      </div>
    </nav>
  );
}

const host = (href: string) => {
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};

/** Logo for known platforms (by link domain), a plain arrow for anything else. */
function BrandMark({ href }: { href: string }) {
  const h = host(href);
  if (h === "fiverr.com" || h.endsWith(".fiverr.com")) {
    // Fiverr's own round app icon.
    return <Image src="/brand/fiverr.png" alt="" fill sizes="56px" className="rounded-full" />;
  }
  if (h === "contra.com" || h.endsWith(".contra.com")) {
    // Contra's star mark, from Contra's own icon set.
    return (
      <span className="grid size-full place-items-center rounded-full bg-bone text-ink">
        <svg viewBox="4.29 4.29 15.42 15.42" aria-hidden="true" className="size-[52%]">
          <path fillRule="evenodd" clipRule="evenodd" fill="currentColor" d={CONTRA_STAR} />
        </svg>
      </span>
    );
  }
  return <span className="grid size-full place-items-center rounded-full bg-bone text-xl text-ink">↗</span>;
}

const CONTRA_STAR =
  "M10.062 7.2303C9.31902 8.36341 8.34636 9.33267 7.20786 10.0723C6.40387 10.622 5.5225 11.0691 4.58301 11.3925V11.6519H11.6476V4.58362H11.399C11.0735 5.53076 10.6208 6.42008 10.0618 7.2303H10.062ZM12.9307 4.58362V11.6822H19.9962V11.4229C19.057 11.0994 18.1761 10.6523 17.3713 10.1026C16.2339 9.363 15.2604 8.39374 14.5174 7.26063C13.9524 6.44191 13.496 5.54239 13.1697 4.58362H12.9307ZM19.9962 12.8979H12.9307V19.9965H13.1697C13.496 19.038 13.9521 18.1382 14.5174 17.3195C15.2604 16.1864 16.2342 15.2171 17.3713 14.4775C18.1761 13.9275 19.057 13.4807 19.9962 13.1573V12.8979ZM11.6479 19.9965V12.9282H4.58329V13.1876C5.5225 13.5111 6.40416 13.9581 7.20814 14.5078C8.34636 15.2474 9.31902 16.217 10.0623 17.3498C10.6214 18.16 11.0738 19.0491 11.3996 19.9962H11.6482L11.6479 19.9965Z";
