import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getProject, getProjects } from "@/lib/content";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Reveal } from "@/components/motion/Reveal";
import Link from "next/link";
import { Parallax } from "@/components/motion/Parallax";

export async function generateStaticParams() {
  const projects = await getProjects();
  // Cache Components rejects an empty list, so the build would fail whenever no
  // case study is published. The placeholder matches no project → notFound().
  if (projects.length === 0) return [{ slug: "__placeholder__" }];
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const found = await getProject(slug);
  if (!found) return {};
  const { project } = found;
  return {
    title: `${project.client} — ${project.title}`,
    description: project.summary,
    openGraph: { images: [{ url: project.image, alt: project.imageAlt }] },
  };
}

// params is read inside Suspense so every case-study link can share one
// prefetched App Shell (see Next's "instant-shell-url-data" insight).
export default function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-svh" />}>
      <CaseStudy params={params} />
    </Suspense>
  );
}

async function CaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const found = await getProject(slug);
  if (!found) notFound();
  const { project, next } = found;

  return (
    <article>
      <header className="px-gutter pb-16 pt-[22vh]">
        <Reveal intro y={12} className="mb-8 flex flex-wrap gap-x-8 gap-y-2 text-mute">
          <span className="eyebrow">{project.client}</span>
          <span className="eyebrow">{project.services.join(" / ")}</span>
          <span className="eyebrow">{project.year}</span>
        </Reveal>
        <SplitReveal as="h1" intro className="display max-w-[16ch] text-huge">
          {project.title}
        </SplitReveal>
        {project.link && (
          <Reveal intro delay={0.4} y={12} className="mt-10">
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="Visit"
              className="group inline-flex items-center gap-3 text-lead underline decoration-line underline-offset-8 transition-colors hover:decoration-signal"
            >
              Visit {linkHost(project.link)}
              <span aria-hidden="true" className="transition-transform duration-500 ease-out-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                ↗
              </span>
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </Reveal>
        )}
      </header>

      <Parallax className="relative mx-gutter aspect-[16/9] overflow-hidden rounded-2xl bg-ink-3">
        <Image src={project.image} alt={project.imageAlt} fill priority sizes="100vw" className="object-cover" />
      </Parallax>

      <section className="grid gap-10 px-gutter py-[14vh] md:grid-cols-12">
        <p className="eyebrow text-mute md:col-span-3">The challenge</p>
        <Reveal className="text-lead md:col-span-8">
          <p>{project.challenge}</p>
        </Reveal>
      </section>

      <section className="grid gap-10 border-t border-line px-gutter py-[14vh] md:grid-cols-12">
        <p className="eyebrow text-mute md:col-span-3">What we did</p>
        <Reveal as="ol" stagger={0.1} className="space-y-8 md:col-span-8">
          {project.approach.map((a) => (
            <li key={a} className="grid grid-cols-[2rem_1fr] items-baseline border-b border-line pb-8">
              <span aria-hidden="true" className="size-2 -translate-y-1 rounded-full bg-signal" />
              <span className="text-lead text-bone/90">{a}</span>
            </li>
          ))}
        </Reveal>
      </section>

      {project.gallery.length > 0 && (
        <section aria-label="Gallery" className="grid gap-4 px-gutter pb-[14vh] md:grid-cols-2">
          {project.gallery.map((g, i) => (
            <Reveal
              key={g.url}
              className={`relative overflow-hidden rounded-2xl bg-ink-3 ${project.gallery.length % 2 === 1 && i === 0 ? "md:col-span-2" : ""}`}
            >
              <Image src={g.url} alt={g.alt} width={g.width} height={g.height} sizes="(min-width: 768px) 50vw, 100vw" className="h-auto w-full" />
            </Reveal>
          ))}
        </section>
      )}

      <section className="border-t border-line px-gutter py-[14vh]">
        <p className="eyebrow mb-12 text-mute">The results</p>
        <Reveal as="dl" stagger={0.1} className="grid gap-10 md:grid-cols-3">
          {project.results.map((r) => (
            <div key={r.label} className="flex flex-col">
              <dt className="order-2 mt-3 text-bone/70">{r.label}</dt>
              <dd className="display order-1 text-huge text-signal">{r.value}</dd>
            </div>
          ))}
        </Reveal>
      </section>

      <Link
        href={`/work/${next.slug}`}
        data-cursor="Next"
        className="group relative block overflow-hidden border-t border-line px-gutter py-[16vh]"
      >
        <p className="eyebrow mb-6 text-mute">Next case study</p>
        <SplitReveal as="p" className="display text-giant transition-colors duration-500 group-hover:text-signal">
          {next.client}
        </SplitReveal>
        <p className="mt-6 max-w-lg text-bone/70">{next.summary}</p>
      </Link>
    </article>
  );
}

/** "behance.net" from "https://www.behance.net/gallery/…". */
function linkHost(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "the project";
  }
}
