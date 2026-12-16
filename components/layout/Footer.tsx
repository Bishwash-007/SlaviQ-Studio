import Link from "next/link";
import { site } from "@/content/site";
import { getSiteSettings } from "@/lib/content";
import { Magnetic } from "@/components/motion/Magnetic";
import { Logo } from "@/components/ui/QTail";
import { FooterCta } from "./FooterCta";

export async function Footer() {
  const { contact } = await getSiteSettings();
  return (
    <footer className="relative overflow-hidden bg-ink-2 px-gutter text-bone">
      <FooterCta />

      <div className="grid gap-12 border-t border-line py-14 md:grid-cols-12 md:gap-10">
        <div className="md:col-span-5">
          <Link href="/" aria-label="SlaviQ Studio, home" className="inline-block">
            <Logo className="h-auto w-[min(320px,70vw)]" />
          </Link>
          <div className="mt-10">
            <p className="eyebrow mb-3 text-mute">New business</p>
            <Magnetic strength={0.2}>
              <a href={`mailto:${contact.email}`} className="text-lead underline decoration-line underline-offset-8 hover:decoration-signal">
                {contact.email}
              </a>
            </Magnetic>
          </div>
        </div>
        <nav aria-label="Footer" className="md:col-span-3 md:col-start-7">
          <p className="eyebrow mb-3 text-mute">Sitemap</p>
          <ul className="space-y-1.5">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-signal">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-3">
          <p className="eyebrow mb-3 text-mute">Elsewhere</p>
          <ul className="space-y-1.5">
            {contact.socials.map((s) => (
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
        <span className="eyebrow">{contact.location}</span>
      </div>
    </footer>
  );
}
