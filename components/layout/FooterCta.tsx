"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SplitReveal } from "@/components/motion/SplitReveal";

/** The big "Let's talk." call to action; shown on the home page only. */
export function FooterCta() {
  const pathname = usePathname();
  if (pathname !== "/") return null;

  return (
    <div className="pb-[14vh] pt-[18vh]">
      <p className="eyebrow mb-6 text-mute">Have an idea that deserves to stand out?</p>
      <Link href="/contact" data-cursor="Let's go" className="group block">
        <SplitReveal as="span" className="display block text-mega transition-colors duration-500 group-hover:text-signal">
          Let&apos;s talk.
        </SplitReveal>
      </Link>
    </div>
  );
}
