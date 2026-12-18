"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_QUERIES } from "@/lib/gsap";
import type { SiteSettings } from "@/lib/validation/admin/site";

/** Numbers count up once when the row scrolls into view. */
export function Results({ stats }: { stats: SiteSettings["stats"] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_QUERIES.motion, () => {
        gsap.utils.toArray<HTMLElement>(".st-value").forEach((el) => {
          const end = Number(el.dataset.value);
          const decimals = Number(el.dataset.decimals);
          const obj = { v: 0 };
          gsap.to(obj, {
            v: end,
            duration: 2,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
            onUpdate: () => {
              el.textContent = obj.v.toFixed(decimals);
            },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="px-gutter py-[14vh]">
      <p className="eyebrow mb-12 text-mute">The studio in numbers</p>
      <dl className="grid border-t border-line sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col border-b border-line py-8 sm:odd:border-r lg:border-r lg:px-6 lg:first:pl-0 lg:last:border-r-0">
            <dt className="order-2 mt-3 max-w-[16rem] text-bone/70">{s.label}</dt>
            <dd className="display order-1 text-huge tabular-nums">
              <span className="st-value" data-value={s.value} data-decimals={s.decimals}>
                {s.value.toFixed(s.decimals)}
              </span>
              <span className="text-signal">{s.suffix}</span>
            </dd>
            
          </div>
        ))}
      </dl>
    </section>
  );
}
