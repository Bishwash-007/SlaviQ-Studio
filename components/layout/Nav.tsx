"use client";

import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap";
import { site } from "@/content/site";
import Link from "next/link";
import { Wordmark } from "@/components/ui/QTail";
import { Magnetic } from "@/components/motion/Magnetic";

export function Nav({ email }: { email: string }) {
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
        className="fixed inset-x-0 top-0 z-50 flex items-center justify-between bg-gradient-to-b from-ink/80 to-transparent px-gutter py-5 text-bone md:grid md:grid-cols-[1fr_auto_1fr]"
      >
        <Link href="/" className="justify-self-start" aria-label="SlaviQ Studio, home">
          <Wordmark className="h-5 w-auto md:h-6" />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-10 justify-self-center md:flex">
          {site.nav.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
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
              </Link>
            );
          })}
        </nav>
        <div className="hidden justify-self-end md:block">
          <Magnetic strength={0.25}>
            <Link
              href="/contact"
              data-cursor="Hello"
              className="group inline-flex items-center gap-2.5 rounded-full bg-signal px-5 py-2.5 text-sm font-medium text-ink"
            >
              Start a project
              <span aria-hidden="true" className="transition-transform duration-500 ease-out-expo group-hover:translate-x-1">
                →
              </span>
            </Link>
          </Magnetic>
        </div>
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
              <Link href={item.href} onClick={() => setOpen(false)} className="menu-item display block text-[17vw]">
                {item.label}
              </Link>
            </div>
          ))}
        </nav>
        <Link
          href="/contact"
          onClick={() => setOpen(false)}
          className="mt-10 inline-flex w-fit items-center gap-3 rounded-full bg-signal px-7 py-4 font-medium text-ink"
        >
          Start a project <span aria-hidden="true">→</span>
        </Link>
        <a href={`mailto:${email}`} className="eyebrow mt-8 text-mute">
          {email}
        </a>
      </div>
    </>
  );
}
