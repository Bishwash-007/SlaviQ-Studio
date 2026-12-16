"use server";

import { eq, sql } from "drizzle-orm";
import { refresh, updateTag } from "next/cache";
import { db, schema } from "@/lib/db";
import { requireUser } from "@/lib/dal";
import { invalid, type ActionResult } from "@/lib/admin/result";
import { IMAGE_TYPES, deleteObject, headObject, mediaUrl, presignUpload } from "@/lib/storage";
import { confirmUploadSchema, createUploadSchema, mediaAltSchema } from "@/lib/validation/admin/media";

export type MediaItem = typeof schema.media.$inferSelect;

/** Step 1: a short-lived signed URL the browser PUTs the file to. */
export async function createUpload(input: unknown): Promise<ActionResult<{ key: string; url: string }>> {
  await requireUser();
  const parsed = createUploadSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { contentType } = parsed.data;
  const key = `uploads/${crypto.randomUUID()}.${IMAGE_TYPES[contentType]}`;
  const url = await presignUpload(key, contentType);
  return { ok: true, data: { key, url } };
}

/** Step 2: after the PUT succeeds, check the object really landed and record it. */
export async function confirmUpload(input: unknown): Promise<ActionResult<MediaItem>> {
  const user = await requireUser();
  const parsed = confirmUploadSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const d = parsed.data;
  try {
    const head = await headObject(d.key);
    if (!head.ContentLength || head.ContentLength !== d.size) {
      return { ok: false, error: "The upload didn't finish. Try again." };
    }
  } catch {
    return { ok: false, error: "The upload didn't finish. Try again." };
  }
  const [row] = await db
    .insert(schema.media)
    .values({ ...d, url: mediaUrl(d.key), uploadedBy: user.id })
    .returning();
  refresh();
  return { ok: true, data: row };
}

export async function updateMediaAlt(input: unknown): Promise<ActionResult> {
  await requireUser();
  const parsed = mediaAltSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  await db.update(schema.media).set({ alt: parsed.data.alt }).where(eq(schema.media.id, parsed.data.id));
  // Alt text is part of the cached public project data.
  updateTag("projects");
  return { ok: true };
}

export async function deleteMedia(id: string): Promise<ActionResult> {
  await requireUser();
  const item = await db.query.media.findFirst({ where: eq(schema.media.id, String(id)) });
  if (!item) return { ok: false, error: "That image no longer exists." };
  const [{ n }] = await db
    .select({ n: sql<number>`count(*)`.mapWith(Number) })
    .from(schema.project)
    .where(sql`${schema.project.coverMediaId} = ${item.id} or ${item.id} = any(${schema.project.galleryMediaIds})`);
  if (n > 0) return { ok: false, error: "A project still uses this image. Swap it out there first." };
  await db.delete(schema.media).where(eq(schema.media.id, item.id));
  await deleteObject(item.key).catch((err) => console.error("Media: object delete failed", item.key, err));
  refresh();
  return { ok: true };
}
