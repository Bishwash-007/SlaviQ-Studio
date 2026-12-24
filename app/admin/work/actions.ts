"use server";

import { and, eq, inArray, ne, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { z } from "zod";
import { db, schema } from "@/lib/db";
import { requireAdmin, requireUser } from "@/lib/dal";
import { invalid, type ActionResult } from "@/lib/admin/result";
import { projectSchema } from "@/lib/validation/admin/project";

const { project } = schema;

/** Create (id = null) or update a case study. Public pages refresh via the "projects" tag. */
export async function saveProject(id: string | null, input: unknown): Promise<ActionResult<{ id: string }>> {
  await requireUser();
  const parsed = projectSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { approach, ...d } = parsed.data;

  const clash = await db.query.project.findFirst({
    where: id ? and(eq(project.slug, d.slug), ne(project.id, id)) : eq(project.slug, d.slug),
    columns: { id: true },
  });
  if (clash) {
    return { ok: false, error: "That page address is taken.", fieldErrors: { slug: ["Another project already uses this page address."] } };
  }

  const wanted = [...new Set([d.coverMediaId, ...d.galleryMediaIds])];
  const found = await db.select({ id: schema.media.id }).from(schema.media).where(inArray(schema.media.id, wanted));
  if (found.length !== wanted.length) {
    return { ok: false, error: "An image was deleted. Choose it again.", fieldErrors: { coverMediaId: ["Choose the cover again."] } };
  }

  const values = { ...d, externalUrl: d.externalUrl || null, approach: approach.map((a) => a.text) };
  let savedId = id;
  if (id) {
    const res = await db.update(project).set(values).where(eq(project.id, id)).returning({ id: project.id });
    if (!res.length) return { ok: false, error: "This project was deleted." };
  } else {
    // New projects go to the end of the list.
    const [{ max }] = await db.select({ max: sql<number>`coalesce(max(${project.sortOrder}), -1)`.mapWith(Number) }).from(project);
    const [row] = await db.insert(project).values({ ...values, sortOrder: max + 1 }).returning({ id: project.id });
    savedId = row.id;
  }
  updateTag("projects");
  return { ok: true, data: { id: savedId! } };
}

export async function setProjectPublished(id: string, published: boolean): Promise<ActionResult> {
  await requireUser();
  if (!z.uuid().safeParse(id).success || typeof published !== "boolean") return { ok: false, error: "Bad request." };
  await db.update(project).set({ published }).where(eq(project.id, id));
  updateTag("projects");
  return { ok: true };
}

export async function reorderProjects(ids: unknown): Promise<ActionResult> {
  await requireUser();
  const parsed = z.array(z.uuid()).max(500).safeParse(ids);
  if (!parsed.success) return { ok: false, error: "Bad request." };
  if (parsed.data.length) {
    // One statement: sort_order = position in the submitted list.
    const cases = sql.join(
      parsed.data.map((pid, i) => sql`when ${pid}::uuid then ${i}::int`),
      sql` `,
    );
    await db
      .update(project)
      .set({ sortOrder: sql`case ${project.id} ${cases} else ${project.sortOrder} end` })
      .where(sql`${project.id} in (${sql.join(parsed.data.map((pid) => sql`${pid}::uuid`), sql`, `)})`);
  }
  updateTag("projects");
  return { ok: true };
}

export async function deleteProject(id: string): Promise<ActionResult> {
  await requireAdmin();
  if (!z.uuid().safeParse(id).success) return { ok: false, error: "Bad request." };
  await db.delete(project).where(eq(project.id, id));
  updateTag("projects");
  redirect("/admin/work");
}
