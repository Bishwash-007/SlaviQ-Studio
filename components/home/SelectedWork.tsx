"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP, MOTION_QUERIES } from "@/lib/gsap";
import { projects } from "@/content/work";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { TransitionLink } from "@/components/motion/Transition";

/**
 * An index of projects. On desktop a preview image trails the cursor and
 * swaps as you move between rows.
 */
export function SelectedWork({ limit = 5 }: { limit?: number }) {
  const root = useRef<HTMLElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const list = projects.slice(0, limit);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MOTION_QUERIES.motion} and (pointer: fine)`, () => {
        const box = preview.current!;
        const imgs = gsap.utils.toArray<HTMLElement>(".wk-img", box);
        gsap.set(box, { xPercent: -50, yPercent: -50, scale: 0.6, autoAlpha: 0 });
        const xTo = gsap.quickTo(box, "x", { duration: 0.6, ease: "power3" });
        const yTo = gsap.quickTo(box, "y", { duration: 0.6, ease: "power3" });
        let lastX = 0;

        const rows = gsap.utils.toArray<HTMLElement>(".wk-row");
        const cleanups = rows.map((row, i) => {
          const enter = () => {
            gsap.to(box, { scale: 1, autoAlpha: 1, duration: 0.5, overwrite: "auto" });
            imgs.forEach((img, j) =>
              gsap.to(img, { clipPath: j === i ? "inset(0% 0 0% 0)" : "inset(0% 0 100% 0)", duration: 0.6, ease: "slaviq.inOut" }),
            );
            gsap.to(row.querySelector(".wk-title"), { x: 24, duration: 0.6 });
          };
          const leave = () => gsap.to(row.querySelector(".wk-title"), { x: 0, duration: 0.6 });
          row.addEventListener("pointerenter", enter);
          row.addEventListener("pointerleave", leave);
          return () => {
            row.removeEventListener("pointerenter", enter);
            row.removeEventListener("pointerleave", leave);
          };
        });

        const section = root.current!;
        const move = (e: PointerEvent) => {
          const r = section.getBoundingClientRect();
          xTo(e.clientX - r.left);
          yTo(e.clientY - r.top);
          gsap.to(box, { rotate: gsap.utils.clamp(-8, 8, (e.clientX - lastX) * 0.4), duration: 0.5, overwrite: "auto" });
          lastX = e.clientX;
        };
        const hide = () => gsap.to(box, { scale: 0.6, autoAlpha: 0, duration: 0.4, overwrite: "auto" });
        const listEl = section.querySelector(".wk-list")!;
        section.addEventListener("pointermove", move);
        listEl.addEventListener("pointerleave", hide);
        return () => {
          cleanups.forEach((c) => c());
          section.removeEventListener("pointermove", move);
          listEl.removeEventListener("pointerleave", hide);
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative px-gutter py-[16vh]">
      <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
        <SplitReveal as="h2" className="display text-huge">
          Selected work
        </SplitReveal>
        <p className="eyebrow text-mute">Recent growth stories</p>
      </div>

      <ul className="wk-list border-t border-line">
        {list.map((p) => (
          <li key={p.slug} className="wk-row border-b border-line">
            <TransitionLink
              href={`/work/${p.slug}`}
              data-cursor="View"
              className="grid items-center gap-4 py-7 md:grid-cols-12 md:py-9"
            >
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl md:hidden">
                <Image src={p.image} alt="" fill sizes="100vw" className="object-cover" />
              </div>
              <span className="wk-title display text-big md:col-span-6">{p.client}</span>
              <span className="text-bone/70 md:col-span-4">{p.title}</span>
              <span className="eyebrow text-mute md:col-span-2 md:text-right">
                {p.services.join(" / ")} · {p.year}
              </span>
            </TransitionLink>
          </li>
        ))}
      </ul>

      <div className="mt-12 flex justify-center">
        <TransitionLink
          href="/work"
          className="rounded-full border border-line px-7 py-4 transition-colors duration-300 hover:border-bone hover:bg-bone hover:text-ink"
        >
          All case studies ({projects.length})
        </TransitionLink>
      </div>

      <div
        ref={preview}
        aria-hidden="true"
        className="pointer-events-none invisible absolute left-0 top-0 z-10 hidden aspect-[4/3] w-[26vw] overflow-hidden rounded-xl md:block"
      >
        {list.map((p) => (
          <div key={p.slug} className="wk-img absolute inset-0" style={{ clipPath: "inset(0% 0 100% 0)" }}>
            <Image src={p.image} alt="" fill sizes="26vw" className="object-cover" />
          </div>
        ))}
      </div>
    </section>
  );
}
