"use server";

import { and, eq, ne, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { z } from "zod";
import { db, schema } from "@/lib/db";
import { requireAdmin, requireUser } from "@/lib/dal";
import { invalid, type ActionResult } from "@/lib/admin/result";
import { serviceSchema } from "@/lib/validation/admin/service";

const { service } = schema;

export async function saveService(id: string | null, input: unknown): Promise<ActionResult<{ id: string }>> {
  await requireUser();
  const parsed = serviceSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { deliverables, ...d } = parsed.data;
  const clash = await db.query.service.findFirst({
    where: id ? and(eq(service.slug, d.slug), ne(service.id, id)) : eq(service.slug, d.slug),
    columns: { id: true },
  });
  if (clash) return { ok: false, error: "That URL is taken.", fieldErrors: { slug: ["Another service already uses this."] } };
  const values = { ...d, deliverables: deliverables.map((x) => x.text) };
  let savedId = id;
  if (id) {
    const res = await db.update(service).set(values).where(eq(service.id, id)).returning({ id: service.id });
    if (!res.length) return { ok: false, error: "This service was deleted." };
  } else {
    const [{ max }] = await db.select({ max: sql<number>`coalesce(max(${service.sortOrder}), -1)`.mapWith(Number) }).from(service);
    const [row] = await db.insert(service).values({ ...values, sortOrder: max + 1 }).returning({ id: service.id });
    savedId = row.id;
  }
  updateTag("services");
  return { ok: true, data: { id: savedId! } };
}

export async function moveService(id: string, direction: "up" | "down"): Promise<ActionResult> {
  await requireUser();
  if (!z.uuid().safeParse(id).success || !["up", "down"].includes(direction)) return { ok: false, error: "Bad request." };
  const rows = await db.select({ id: service.id }).from(service).orderBy(service.sortOrder, service.title);
  const i = rows.findIndex((r) => r.id === id);
  const j = direction === "up" ? i - 1 : i + 1;
  if (i === -1 || j < 0 || j >= rows.length) return { ok: true };
  [rows[i], rows[j]] = [rows[j], rows[i]];
  await Promise.all(rows.map((r, k) => db.update(service).set({ sortOrder: k }).where(eq(service.id, r.id))));
  updateTag("services");
  return { ok: true };
}

export async function deleteService(id: string): Promise<ActionResult> {
  await requireAdmin();
  if (!z.uuid().safeParse(id).success) return { ok: false, error: "Bad request." };
  await db.delete(service).where(eq(service.id, id));
  updateTag("services");
  redirect("/admin/services");
}
