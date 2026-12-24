"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { gsap, useGSAP, Flip, ScrollTrigger } from "@/lib/gsap";
import type { Project } from "@/lib/content";
import { PROJECT_SERVICES } from "@/lib/validation/admin/project";
import Link from "next/link";

const FILTERS = ["All", ...PROJECT_SERVICES] as const;
type Filter = (typeof FILTERS)[number];

/** Case-study grid; filtering reflows the cards with Flip. */
export function WorkGrid({ projects }: { projects: Project[] }) {
  const root = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const flipTween = useRef<gsap.core.Timeline | null>(null);
  const grid = useRef<HTMLUListElement>(null);
  const prevHeight = useRef(0);
  const [filter, setFilter] = useState<Filter>("All");

  const shown = projects.filter((p) => filter === "All" || p.services.includes(filter));
  const shownIndex = new Map(shown.map((p, i) => [p.slug, i]));

  const choose = (f: Filter) => {
    if (f === filter) return;
    // Measure the grid first: getState() finishes any in-progress reflow
    // (after recording where cards are mid-flight), which would also snap the
    // held height to its end value.
    prevHeight.current = grid.current?.offsetHeight ?? 0;
    flipState.current = Flip.getState(".wg-card");
    setFilter(f);
  };

  useGSAP(
    () => {
      const state = flipState.current;
      if (!state) return;
      flipState.current = null;

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const visibleCards = gsap.utils.toArray<HTMLElement>(".wg-card:not(.hidden)");
      const nextHeight = grid.current!.offsetHeight;

      if (reduce) {
        gsap.set(visibleCards, { opacity: 1, scale: 1 });
        ScrollTrigger.refresh();
        return;
      }

      let entering: Element[] = [];
      flipTween.current = Flip.from(state, {
        duration: 0.9,
        ease: "slaviq.inOut",
        absolute: true,
        stagger: 0.04,
        onEnter: (els) => {
          entering = els;
          // A card caught mid-fade-out by a quick re-click still has that fade
          // running; cancel it so it can't flash the card at its new spot.
          gsap.killTweensOf(els, "opacity,scale");
          return gsap.fromTo(
            els,
            { opacity: 0, scale: 0.92 },
            { opacity: 1, scale: 1, duration: 0.7, delay: 0.25, stagger: 0.06, ease: "slaviq.out" },
          );
        },
        onLeave: (els) => {
          gsap.killTweensOf(els, "opacity,scale");
          return gsap.to(els, { opacity: 0, scale: 0.92, duration: 0.45, ease: "power2.in" });
        },
        onComplete: () => {
          // Only release the held height once every card is back in flow.
          gsap.set(grid.current, { clearProps: "height" });
          ScrollTrigger.refresh();
        },
      });
      // Cards that stay may have been caught mid-fade by a quick re-click;
      // bring them fully back. Entering cards are excluded: they have their
      // own delayed fade-in, and touching them here would make them flash.
      const staying = visibleCards.filter((c) => !entering.includes(c));
      gsap.killTweensOf(staying, "opacity,scale");
      gsap.to(staying, { opacity: 1, scale: 1, duration: 0.4 });

      // absolute:true lifts every card out of flow, which would collapse the
      // grid (pulling the footer up and making the browser jump the scroll
      // position). Hold the old height and ease it to the new one over the
      // *whole* reflow, staggers included.
      flipTween.current.fromTo(
        grid.current,
        { height: prevHeight.current },
        { height: nextHeight, duration: flipTween.current.duration(), ease: "slaviq.inOut" },
        0,
      );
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

      <ul ref={grid} className="grid gap-x-6 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => {
          const i = shownIndex.get(p.slug);
          // Stagger based on position among *visible* cards: the right-hand column
          // with two per row, the middle one with three.
          const offset =
            i === undefined ? "" : `${i % 2 === 1 ? "md:max-lg:mt-[18vh]" : ""} ${i % 3 === 1 ? "lg:mt-[12vh]" : ""}`;
          return (
            <li
              key={p.slug}
              data-flip-id={p.slug}
              className={`wg-card ${i === undefined ? "hidden" : ""} ${offset}`}
            >
              <Link href={`/work/${p.slug}`} data-cursor="View" className="group block">
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-ink-3">
                  <Image
                    src={p.image}
                    alt={`${p.client} project`}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                    className="object-cover transition-transform duration-[1.2s] ease-out-expo group-hover:scale-[1.04]"
                  />
                </div>
                <div className="mt-5 flex items-start justify-between gap-6">
                  <div>
                    <h2 className="display text-big lg:text-[clamp(1.75rem,2.5vw,2.75rem)]">{p.client}</h2>
                    <p className="mt-2 text-bone/70">{p.title}</p>
                  </div>
                  <span className="eyebrow shrink-0 pt-2 text-mute">{p.year}</span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
