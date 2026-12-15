"use client";

import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap";
import { site } from "@/content/site";
import { TransitionLink } from "@/components/motion/Transition";
import { Wordmark } from "@/components/ui/QTail";

export function Nav() {
  const bar = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const firstRun = useRef(true);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Hide on scroll down, show on scroll up.
  useGSAP(() => {
    const show = gsap.quickTo(bar.current, "yPercent", { duration: 0.5, ease: "power3.out" });
    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate(self) {
        if (self.scroll() < 120) show(0);
        else show(self.direction === 1 ? -110 : 0);
      },
    });
    return () => st.kill();
  });

  // Mobile menu: animate whenever `open` changes (skipped on first render).
  useGSAP(
    () => {
      if (firstRun.current) {
        firstRun.current = false;
        return;
      }
      const tl = gsap.timeline({ defaults: { ease: "slaviq.inOut" } });
      if (open) {
        tl.set(menu.current, { visibility: "visible" })
          .fromTo(menu.current, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.7 })
          .fromTo(".menu-item", { yPercent: 110 }, { yPercent: 0, stagger: 0.06, duration: 0.8, ease: "slaviq.out" }, "-=0.35");
      } else {
        tl.to(menu.current, { clipPath: "inset(0 0 100% 0)", duration: 0.6 }).set(menu.current, { visibility: "hidden" });
      }
    },
    { dependencies: [open], scope: menu },
  );

  return (
    <>
      <header
        ref={bar}
        className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-gutter py-5 text-bone mix-blend-difference"
      >
        <TransitionLink href="/" className="text-2xl" aria-label="SlaviQ Studio, home">
          <Wordmark />
        </TransitionLink>
        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {site.nav.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <TransitionLink
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="group eyebrow relative py-1"
              >
                {item.label}
                <span
                  className={`absolute -bottom-0.5 left-0 h-px w-full origin-left bg-current transition-transform duration-500 ease-out-expo ${
                    active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </TransitionLink>
            );
          })}
        </nav>
        <button
          type="button"
          className="eyebrow md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </header>

      <div
        ref={menu}
        id="mobile-menu"
        className="invisible fixed inset-0 z-40 flex flex-col justify-end bg-ink-2 px-gutter pb-10 pt-28 md:hidden"
      >
        <nav aria-label="Mobile" className="flex flex-col gap-2">
          {site.nav.map((item) => (
            <div key={item.href} className="overflow-hidden">
              <TransitionLink href={item.href} onClick={() => setOpen(false)} className="menu-item display block text-[17vw]">
                {item.label}
              </TransitionLink>
            </div>
          ))}
        </nav>
        <a href={`mailto:${site.email}`} className="eyebrow mt-10 text-mute">
          {site.email}
        </a>
      </div>
    </>
  );
}
