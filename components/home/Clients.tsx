import type { SiteSettings } from "@/lib/validation/admin/site";
import { Marquee } from "@/components/motion/Marquee";

export function Clients({ clients }: { clients: SiteSettings["clients"] }) {
  return (
    <section aria-label="Clients" className="border-y border-line py-10">
      <p className="eyebrow mb-8 px-gutter text-mute">Trusted by teams who wanted more</p>
      <Marquee duration={40}>
        {clients.map((c) => (
          <span key={c} className="display flex items-center whitespace-nowrap text-big text-bone/90">
            <span className="px-8">{c}</span>
            <span aria-hidden="true" className="size-3 rounded-full bg-signal" />
          </span>
        ))}
      </Marquee>
    </section>
  );
}
