"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { gsap, useGSAP, Flip, ScrollTrigger } from "@/lib/gsap";
import type { Project } from "@/content/work";
import { TransitionLink } from "@/components/motion/Transition";

const FILTERS = ["All", "Strategy", "Branding", "Marketing", "Digital"] as const;
type Filter = (typeof FILTERS)[number];

/** Case-study grid; filtering reflows the cards with Flip. */
export function WorkGrid({ projects }: { projects: Project[] }) {
  const root = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const [filter, setFilter] = useState<Filter>("All");

  const visible = (p: Project) => filter === "All" || p.services.includes(filter);

  const choose = (f: Filter) => {
    if (f === filter) return;
    flipState.current = Flip.getState(".wg-card", { props: "opacity" });
    setFilter(f);
  };

  useGSAP(
    () => {
      const state = flipState.current;
      if (!state) return;
      flipState.current = null;
      Flip.from(state, {
        duration: 0.8,
        ease: "slaviq.inOut",
        absolute: true,
        stagger: 0.03,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.6 }),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.94, duration: 0.4 }),
        onComplete: () => ScrollTrigger.refresh(),
      });
    },
    { dependencies: [filter], scope: root },
  );

  return (
    <div ref={root} className="px-gutter pb-[14vh]">
      <div role="group" aria-label="Filter by service" className="mb-12 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => choose(f)}
            className={`rounded-full border px-5 py-2.5 text-sm transition-colors duration-300 ${
              filter === f ? "border-bone bg-bone text-ink" : "border-line text-bone/80 hover:border-bone"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <ul className="grid gap-x-6 gap-y-16 md:grid-cols-2">
        {projects.map((p, i) => (
          <li
            key={p.slug}
            data-flip-id={p.slug}
            className={`wg-card ${visible(p) ? "" : "hidden"} ${i % 2 === 1 ? "md:mt-[18vh]" : ""}`}
          >
            <TransitionLink href={`/work/${p.slug}`} data-cursor="View" className="group block">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-ink-3">
                <Image
                  src={p.image}
                  alt={`${p.client} project`}
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover transition-transform duration-[1.2s] ease-out-expo group-hover:scale-[1.04]"
                />
              </div>
              <div className="mt-5 flex items-start justify-between gap-6">
                <div>
                  <h2 className="display text-big">{p.client}</h2>
                  <p className="mt-2 text-bone/70">{p.title}</p>
                </div>
                <span className="eyebrow shrink-0 pt-2 text-mute">{p.year}</span>
              </div>
            </TransitionLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
