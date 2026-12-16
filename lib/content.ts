import "server-only";
import { asc, eq, inArray } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db, schema } from "@/lib/db";
import { getSettings as readSettings } from "@/lib/admin/queries";
import type { SiteSettings } from "@/lib/validation/admin/site";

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
