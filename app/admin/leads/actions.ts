"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { z } from "zod";
import { db, schema } from "@/lib/db";
import { requireAdmin, requireUser } from "@/lib/dal";
import { invalid, type ActionResult } from "@/lib/admin/result";
import { leadNoteSchema, leadStatusSchema } from "@/lib/validation/admin/lead";

export async function setLeadStatus(input: unknown): Promise<ActionResult> {
  await requireUser();
  const parsed = leadStatusSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  await db.update(schema.lead).set({ status: parsed.data.status }).where(eq(schema.lead.id, parsed.data.id));
  refresh();
  return { ok: true };
}

export async function addLeadNote(input: unknown): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = leadNoteSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  await db.insert(schema.leadNote).values({ ...parsed.data, authorId: user.id });
  refresh();
  return { ok: true };
}

export async function deleteLead(id: string): Promise<ActionResult> {
  await requireAdmin();
  if (!z.uuid().safeParse(id).success) return { ok: false, error: "Bad request." };
  await db.delete(schema.lead).where(eq(schema.lead.id, id));
  redirect("/admin/leads");
}
