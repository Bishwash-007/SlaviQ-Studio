import "server-only";
import { asc, eq, inArray } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db, schema } from "@/lib/db";
import { getSettings as readSettings } from "@/lib/admin/queries";
import { settingImageIds, type SiteSettings } from "@/lib/validation/admin/site";
import { aboutFallbackImages } from "@/content/about";

/*
 * Public-site reads. Cached indefinitely and tagged; admin server actions call
 * updateTag("projects" | "services" | "site") so edits go live immediately
 * while pages stay prerendered.
 */

export type PublicImage = { url: string; alt: string; width: number; height: number };

export type Project = {
  slug: string;
  client: string;
  title: string;
  year: string;
  services: string[];
  summary: string;
  challenge: string;
  approach: string[];
  results: { value: string; label: string }[];
  image: string;
  imageAlt: string;
  gallery: PublicImage[];
  /** Optional outside link (live site, Behance, …). */
  link: string | null;
};

export type Service = { slug: string; title: string; short: string; body: string; deliverables: string[] };

const { project, media, service } = schema;

/** Published case studies, in admin order. */
export async function getProjects(): Promise<Project[]> {
  "use cache";
  cacheTag("projects");
  cacheLife("max");
  const rows = await db
    .select({ p: project, cover: { url: media.url, alt: media.alt } })
    .from(project)
    .leftJoin(media, eq(media.id, project.coverMediaId))
    .where(eq(project.published, true))
    .orderBy(asc(project.sortOrder), asc(project.createdAt));

  const galleryIds = [...new Set(rows.flatMap((r) => r.p.galleryMediaIds))];
  const gallery = galleryIds.length
    ? await db
        .select({ id: media.id, url: media.url, alt: media.alt, width: media.width, height: media.height })
        .from(media)
        .where(inArray(media.id, galleryIds))
    : [];
  const byId = new Map(gallery.map((g) => [g.id, g]));

  return rows.map(({ p, cover }) => ({
    slug: p.slug,
    client: p.client,
    title: p.title,
    year: p.year,
    services: p.services,
    summary: p.summary,
    challenge: p.challenge,
    approach: p.approach,
    results: p.results,
    image: cover?.url ?? "/work/northwind.jpg",
    imageAlt: cover?.alt || `${p.client}: ${p.title}`,
    link: p.externalUrl,
    gallery: p.galleryMediaIds.flatMap((id) => {
      const g = byId.get(id);
      return g ? [{ url: g.url, alt: g.alt, width: g.width, height: g.height }] : [];
    }),
  }));
}

export async function getProject(slug: string) {
  const projects = await getProjects();
  const i = projects.findIndex((p) => p.slug === slug);
  if (i === -1) return null;
  return { project: projects[i], next: projects[(i + 1) % projects.length] };
}

export async function getServices(): Promise<Service[]> {
  "use cache";
  cacheTag("services");
  cacheLife("max");
  const rows = await db.select().from(service).orderBy(asc(service.sortOrder), asc(service.title));
  return rows.map(({ slug, title, short, body, deliverables }) => ({ slug, title, short, body, deliverables }));
}

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag("site");
  cacheLife("max");
  return readSettings();
}

export type AboutImage = { url: string; alt: string };

/** About page copy with its chosen images resolved (built-in photos when none is set). */
export async function getAbout() {
  "use cache";
  cacheTag("site");
  cacheLife("max");
  const { aboutIntro, aboutValues, aboutTeam, aboutTimeline, aboutPeople, stats } = await readSettings();
  const ids = [...new Set([aboutIntro, aboutTeam, aboutPeople].flatMap(settingImageIds))];
  const rows = ids.length
    ? await db.select({ id: media.id, url: media.url, alt: media.alt }).from(media).where(inArray(media.id, ids))
    : [];
  const byId = new Map(rows.map((r) => [r.id, r]));
  const image = (id: string | null, fallback: AboutImage, label: string): AboutImage => {
    const m = id ? byId.get(id) : undefined;
    return m ? { url: m.url, alt: m.alt || label } : fallback;
  };
  return {
    intro: { ...aboutIntro, image: image(aboutIntro.imageId, aboutFallbackImages.intro, "The SlaviQ studio") },
    values: aboutValues,
    team: { ...aboutTeam, image: image(aboutTeam.imageId, aboutFallbackImages.team, "The SlaviQ team") },
    timeline: aboutTimeline,
    people: {
      ...aboutPeople,
      members: aboutPeople.members.map(({ imageId, ...m }) => {
        const img = imageId ? byId.get(imageId) : undefined;
        return { ...m, image: img ? { url: img.url, alt: img.alt || m.name } : null };
      }),
    },
    stats,
  };
}
