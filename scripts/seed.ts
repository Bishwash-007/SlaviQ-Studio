/**
 * One-off seed: copies the original content/*.ts data into Neon, uploads the
 * stand-in project photos to the bucket, and invites the first admin.
 * Safe to re-run: every step skips rows that already exist.
 *
 *   npm run db:seed
 *
 * First admin: ADMIN_EMAIL (falls back to CONTACT_EMAIL) and ADMIN_NAME.
 */
import { readFile } from "node:fs/promises";
import { eq } from "drizzle-orm";
import sharp from "sharp";
import { db, schema } from "@/lib/db";
import { auth, takeMailFailure } from "@/lib/auth";
import { mediaUrl, putObject } from "@/lib/storage";
import { projects } from "@/content/work";
import { services } from "@/content/services";
import { clients, hireLinks, site, stats, steps } from "@/content/site";
import { aboutIntro, aboutPeople, aboutTeam, aboutTimeline, aboutValues } from "@/content/about";
import type { SiteSettings } from "@/lib/validation/admin/site";

async function seedMedia(file: string, alt: string) {
  const key = `seed/${file.split("/").pop()}`;
  const existing = await db.query.media.findFirst({ where: eq(schema.media.key, key) });
  if (existing) return existing.id;
  const body = await readFile(`public${file}`);
  const { width = 0, height = 0 } = await sharp(body).metadata();
  await putObject(key, body, "image/jpeg");
  const [row] = await db
    .insert(schema.media)
    .values({ key, url: mediaUrl(key), contentType: "image/jpeg", width, height, size: body.byteLength, alt })
    .returning({ id: schema.media.id });
  console.log(`  uploaded ${key}`);
  return row.id;
}

async function seedProjects() {
  console.log("Projects");
  for (const [i, p] of projects.entries()) {
    const exists = await db.query.project.findFirst({ where: eq(schema.project.slug, p.slug) });
    if (exists) continue;
    const coverMediaId = await seedMedia(p.image, `${p.client}: ${p.title}`);
    await db.insert(schema.project).values({
      slug: p.slug,
      client: p.client,
      title: p.title,
      year: p.year,
      services: p.services,
      summary: p.summary,
      challenge: p.challenge,
      approach: p.approach,
      results: p.results,
      coverMediaId,
      published: true,
      sortOrder: i,
    });
    console.log(`  ${p.slug}`);
  }
}

async function seedServices() {
  console.log("Services");
  for (const [i, s] of services.entries()) {
    await db
      .insert(schema.service)
      .values({ slug: s.slug, title: s.title, short: s.short, body: s.body, deliverables: s.deliverables, sortOrder: i })
      .onConflictDoNothing({ target: schema.service.slug });
  }
}

async function seedSettings() {
  console.log("Site settings");
  const values: SiteSettings = {
    stats: stats.map((s) => ({ ...s })),
    clients: [...clients],
    steps: steps.map((s) => ({ ...s })),
    contact: { email: site.email, location: site.location, socials: site.socials.map((s) => ({ ...s })) },
    hireLinks: hireLinks.map((l) => ({ ...l })),
    aboutIntro,
    aboutValues,
    aboutTeam,
    aboutTimeline,
    aboutPeople,
  };
  for (const [key, value] of Object.entries(values)) {
    await db.insert(schema.siteSetting).values({ key, value }).onConflictDoNothing();
  }
}

async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL || process.env.CONTACT_EMAIL)?.toLowerCase();
  const name = process.env.ADMIN_NAME || "SlaviQ Admin";
  if (!email) {
    console.log("Admin: skipped (set ADMIN_EMAIL)");
    return;
  }
  const exists = await db.query.user.findFirst({ where: eq(schema.user.email, email) });
  if (exists) {
    console.log("Admin: already exists");
    return;
  }
  // Random throwaway password: the owner sets their own from the invite email.
  await auth.api.createUser({
    body: { email, name, role: "admin", password: crypto.randomUUID() + crypto.randomUUID() },
  });
  const base = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  await auth.api.requestPasswordReset({ body: { email, redirectTo: `${base}/reset-password?invite=1` } });
  const failure = takeMailFailure(email);
  console.log(
    failure
      ? `Admin: created, but the set-password email failed (${failure}). Use "Forgot your password?" on /login once email works.`
      : "Admin: created, and a set-password email was sent to the admin address",
  );
}

async function main() {
  await seedProjects();
  await seedServices();
  await seedSettings();
  await seedAdmin();
  console.log("Done.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
