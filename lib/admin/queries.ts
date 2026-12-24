import "server-only";
import { and, asc, count, desc, eq, gte, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { IMAGE_SETTING_KEYS, settingImageIds, siteSettingSchemas, type SiteSettings } from "@/lib/validation/admin/site";
import { aboutIntro, aboutPeople, aboutTeam, aboutTimeline, aboutValues } from "@/content/about";
import { hireLinks } from "@/content/site";
import type { LeadStatus } from "@/lib/validation/admin/lead";

/*
 * Admin reads. Callers must have run requireUser() / requireAdmin() first;
 * nothing here is cached across users.
 */

const { lead, leadNote, media, project, service, siteSetting, user } = schema;

export const OPEN_STATUSES: LeadStatus[] = ["new", "contacted", "qualified"];

export async function countNewLeads() {
  const [row] = await db.select({ n: count() }).from(lead).where(eq(lead.status, "new"));
  return row.n;
}

/* ---------- Overview ---------- */

export async function getOverview() {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 864e5);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const twelveWeeksAgo = new Date(now.getTime() - 12 * 7 * 864e5);

  const [totals, weekly, byService, byBudget, latest] = await Promise.all([
    db
      .select({
        newThisWeek: sql<number>`count(*) filter (where ${lead.createdAt} >= ${weekAgo})`.mapWith(Number),
        open: sql<number>`count(*) filter (where ${inArray(lead.status, OPEN_STATUSES)})`.mapWith(Number),
        wonThisMonth: sql<number>`count(*) filter (where ${lead.status} = 'won' and ${lead.updatedAt} >= ${monthStart})`.mapWith(Number),
        total: count(),
        published: sql<number>`(select count(*) from ${project} where ${project.published})`.mapWith(Number),
      })
      .from(lead),
    db
      .select({
        week: sql<string>`to_char(date_trunc('week', ${lead.createdAt}), 'YYYY-MM-DD')`,
        n: count(),
      })
      .from(lead)
      .where(gte(lead.createdAt, twelveWeeksAgo))
      .groupBy(sql`1`)
      .orderBy(sql`1`),
    db
      .select({ label: sql<string>`unnest(${lead.services})`, n: count() })
      .from(lead)
      .groupBy(sql`1`)
      .orderBy(desc(count())),
    db.select({ label: lead.budget, n: count() }).from(lead).groupBy(lead.budget).orderBy(desc(count())),
    db.select().from(lead).orderBy(desc(lead.createdAt)).limit(5),
  ]);

  // Fill empty weeks so the chart has 12 evenly spaced bars.
  const counts = new Map(weekly.map((w) => [w.week, w.n]));
  const monday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
  const weeks = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(monday.getTime() - (11 - i) * 7 * 864e5);
    const key = d.toISOString().slice(0, 10);
    return { week: key, n: counts.get(key) ?? 0 };
  });

  return { totals: totals[0], weeks, byService, byBudget, latest };
}

/* ---------- Leads ---------- */

export const LEADS_PAGE_SIZE = 25;

export type LeadFilters = { status?: LeadStatus; service?: string; budget?: string; q?: string; page: number };

export async function listLeads(f: LeadFilters) {
  const where: SQL[] = [];
  if (f.status) where.push(eq(lead.status, f.status));
  if (f.service) where.push(sql`${f.service} = any(${lead.services})`);
  if (f.budget) where.push(eq(lead.budget, f.budget));
  if (f.q) {
    const like = `%${f.q.replace(/[%_\\]/g, "\\$&")}%`;
    where.push(or(ilike(lead.name, like), ilike(lead.email, like), ilike(lead.company, like))!);
  }
  const condition = where.length ? and(...where) : undefined;
  const [rows, [{ total }]] = await Promise.all([
    db
      .select()
      .from(lead)
      .where(condition)
      .orderBy(desc(lead.createdAt))
      .limit(LEADS_PAGE_SIZE)
      .offset((f.page - 1) * LEADS_PAGE_SIZE),
    db.select({ total: count() }).from(lead).where(condition),
  ]);
  return { rows, total };
}

export async function getLead(id: string) {
  const row = await db.query.lead.findFirst({ where: eq(lead.id, id) });
  if (!row) return null;
  const notes = await db
    .select({ id: leadNote.id, body: leadNote.body, createdAt: leadNote.createdAt, author: user.name })
    .from(leadNote)
    .leftJoin(user, eq(user.id, leadNote.authorId))
    .where(eq(leadNote.leadId, id))
    .orderBy(asc(leadNote.createdAt));
  return { ...row, notes };
}

/* ---------- Work ---------- */

export async function listProjects() {
  return db
    .select({
      id: project.id,
      slug: project.slug,
      client: project.client,
      title: project.title,
      year: project.year,
      services: project.services,
      published: project.published,
      sortOrder: project.sortOrder,
      updatedAt: project.updatedAt,
      coverUrl: media.url,
    })
    .from(project)
    .leftJoin(media, eq(media.id, project.coverMediaId))
    .orderBy(asc(project.sortOrder), asc(project.createdAt));
}

export async function getProjectById(id: string) {
  return (await db.query.project.findFirst({ where: eq(project.id, id) })) ?? null;
}

/* ---------- Services ---------- */

export async function listServices() {
  return db.select().from(service).orderBy(asc(service.sortOrder), asc(service.title));
}

export async function getServiceById(id: string) {
  return (await db.query.service.findFirst({ where: eq(service.id, id) })) ?? null;
}

/* ---------- Site settings ---------- */

/** Used when a setting has no row yet (or an invalid one), so pages still render. */
const SETTING_FALLBACKS: SiteSettings = {
  stats: [],
  clients: [],
  steps: [],
  contact: { email: "", location: "", socials: [] },
  hireLinks,
  aboutIntro,
  aboutValues,
  aboutTeam,
  aboutTimeline,
  aboutPeople,
};

export async function getSettings(): Promise<SiteSettings> {
  const rows = await db.select().from(siteSetting);
  const map = new Map(rows.map((r) => [r.key, r.value]));
  const out = {} as Record<string, unknown>;
  for (const [key, schemaFor] of Object.entries(siteSettingSchemas)) {
    const parsed = schemaFor.safeParse(map.get(key));
    out[key] = parsed.success ? parsed.data : SETTING_FALLBACKS[key as keyof SiteSettings];
  }
  return out as SiteSettings;
}

/** Media ids chosen on site pages (About photos), with where each is used. */
export async function settingImageUsage(): Promise<Map<string, string>> {
  const rows = await db
    .select({ key: siteSetting.key, value: siteSetting.value })
    .from(siteSetting)
    .where(inArray(siteSetting.key, [...IMAGE_SETTING_KEYS]));
  const used = new Map<string, string>();
  for (const r of rows) for (const id of settingImageIds(r.value)) used.set(id, "About page");
  return used;
}

/* ---------- Media ---------- */

export async function listMedia() {
  const rows = await db.select().from(media).orderBy(desc(media.createdAt));
  // Which projects use each image (cover or gallery), so deletes can be blocked.
  const usage = await db
    .select({ id: project.id, title: project.client, cover: project.coverMediaId, gallery: project.galleryMediaIds })
    .from(project);
  const pageUsage = await settingImageUsage();
  return rows.map((m) => ({
    ...m,
    usedBy: [
      ...usage.filter((p) => p.cover === m.id || p.gallery.includes(m.id)).map((p) => p.title),
      ...(pageUsage.has(m.id) ? [pageUsage.get(m.id)!] : []),
    ],
  }));
}

/* ---------- Team ---------- */

export async function listTeam() {
  const users = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      banned: user.banned,
      createdAt: user.createdAt,
      // Raw SQL: inside a subquery Drizzle leaves column names unqualified. Auth
      // timestamps are stored as UTC without a zone, so mark them as UTC.
      lastSeen: sql<string | null>`(select to_char(max(s.updated_at), 'YYYY-MM-DD"T"HH24:MI:SS"Z"') from "session" s where s.user_id = "user"."id")`,
      // Set when they choose a password from the invite email (see onPasswordReset in lib/auth.ts).
      activated: user.emailVerified,
    })
    .from(user)
    .orderBy(asc(user.createdAt));
  return users;
}
