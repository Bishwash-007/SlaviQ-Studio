"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { openIntroGate } from "@/lib/intro";
import { QTail, Wordmark } from "@/components/ui/QTail";

/**
 * First-visit preloader: a loading percentage while the Q tail draws, then the
 * panel splits away. Skipped for the rest of the session and under reduced
 * motion (the inline head script sets html.preloaded / html.reduced).
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const html = document.documentElement;
      if (html.classList.contains("preloaded") || html.classList.contains("reduced")) {
        openIntroGate();
        return;
      }
      try {
        sessionStorage.setItem("slaviq:preloaded", "1");
      } catch {}

      const counter = { v: 0 };
      gsap
        .timeline()
        .to(counter, {
          v: 100,
          duration: 2,
          ease: "power3.inOut",
          onUpdate: () => {
            if (count.current) count.current.textContent = `${Math.round(counter.v)}%`;
          },
        })
        .fromTo("path", { drawSVG: "0%" }, { drawSVG: "100%", duration: 2, ease: "power3.inOut" }, 0)
        .to(".pl-meta", { yPercent: -110, duration: 0.6, stagger: 0.05, ease: "slaviq.inOut" }, ">-0.1")
        .to(".pl-half-top", { yPercent: -100, duration: 1, ease: "slaviq.inOut" }, ">-0.2")
        .to(".pl-half-bottom", { yPercent: 100, duration: 1, ease: "slaviq.inOut" }, "<")
        .add(openIntroGate, "<0.35")
        .set(root.current, { display: "none" });
    },
    { scope: root },
  );

  return (
    <div ref={root} data-preloader aria-hidden="true" className="fixed inset-0 z-[80] text-bone">
      <div className="pl-half-top absolute inset-x-0 top-0 h-1/2 bg-ink-2" />
      <div className="pl-half-bottom absolute inset-x-0 bottom-0 h-1/2 bg-ink-2" />
      <div className="relative flex h-full flex-col justify-between px-gutter py-6">
        <div className="flex justify-between overflow-hidden">
          <span className="pl-meta block">
            <Wordmark className="h-4 w-auto md:h-5" />
          </span>
          <span className="pl-meta eyebrow block">Creative studio</span>
        </div>
        <QTail strokeWidth={8} className="mx-auto w-[min(70vw,560px)] text-signal" />
        <div className="flex items-end justify-between overflow-hidden">
          <span className="pl-meta eyebrow block">Loading the good stuff</span>
          <span ref={count} className="pl-meta display block text-giant tabular-nums">
            0%
          </span>
        </div>
      </div>
    </div>
  );
}
