import Image from "next/image";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import type { AboutImage } from "@/lib/content";

type Member = { name: string; role: string; bio: string; image: AboutImage | null };

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

/** "Meet the team" grid. Renders nothing until people are added in the admin. */
export function People({ label, heading, members }: { label: string; heading: string; members: Member[] }) {
  if (members.length === 0) return null;
  return (
    <section className="border-t border-line px-gutter py-[16vh]">
      <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
        <SplitReveal as="h2" className="display text-huge">
          {heading}
        </SplitReveal>
        <p className="eyebrow text-mute">{label}</p>
      </div>
      <Reveal as="ul" stagger={0.08} className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {members.map((m, i) => (
          <li key={i}>
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-ink-3">
              {m.image ? (
                <Image
                  src={m.image.url}
                  alt={m.image.alt}
                  fill
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                  className="object-cover"
                />
              ) : (
                <span aria-hidden="true" className="display absolute inset-0 grid place-items-center text-huge text-mute">
                  {initials(m.name)}
                </span>
              )}
            </div>
            <h3 className="display mt-6 text-big">{m.name}</h3>
            <p className="eyebrow mt-2 text-signal">{m.role}</p>
            {m.bio && <p className="mt-4 max-w-sm text-bone/70">{m.bio}</p>}
          </li>
        ))}
      </Reveal>
    </section>
  );
}
