import { site } from "@/content/site";
import { TransitionLink } from "@/components/motion/Transition";
import { Magnetic } from "@/components/motion/Magnetic";
import { SplitReveal } from "@/components/motion/SplitReveal";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-ink-2 px-gutter pt-[18vh] text-bone">
      <p className="eyebrow mb-6 text-mute">Have a business that wants to grow?</p>
      <TransitionLink href="/contact" data-cursor="Let's go" className="group block">
        <SplitReveal as="span" className="display block text-mega transition-colors duration-500 group-hover:text-signal">
          Let&apos;s talk.
        </SplitReveal>
      </TransitionLink>

      <div className="mt-[14vh] grid gap-10 border-t border-line py-10 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="eyebrow mb-3 text-mute">New business</p>
          <Magnetic strength={0.2}>
            <a href={`mailto:${site.email}`} className="text-lead underline decoration-line underline-offset-8 hover:decoration-signal">
              {site.email}
            </a>
          </Magnetic>
        </div>
        <nav aria-label="Footer" className="md:col-span-3">
          <p className="eyebrow mb-3 text-mute">Sitemap</p>
          <ul className="space-y-1.5">
            {site.nav.map((item) => (
              <li key={item.href}>
                <TransitionLink href={item.href} className="hover:text-signal">
                  {item.label}
                </TransitionLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-4">
          <p className="eyebrow mb-3 text-mute">Elsewhere</p>
          <ul className="space-y-1.5">
            {site.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer" className="hover:text-signal">
                  {s.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex flex-wrap justify-between gap-4 border-t border-line py-6 text-mute">
        <span className="eyebrow">© 2026 {site.name}</span>
        <span className="eyebrow">{site.location}</span>
      </div>
    </footer>
  );
}
