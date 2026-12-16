"use server";

import { updateTag } from "next/cache";
import { db, schema } from "@/lib/db";
import { requireUser } from "@/lib/dal";
import { invalid, type ActionResult } from "@/lib/admin/result";
import { siteSettingSchemas, type SiteSettingKey } from "@/lib/validation/admin/site";

export async function saveSetting(key: SiteSettingKey, value: unknown): Promise<ActionResult> {
  await requireUser();
  const schemaFor = siteSettingSchemas[key];
  if (!schemaFor) return { ok: false, error: "Unknown setting." };
  const parsed = schemaFor.safeParse(value);
  if (!parsed.success) return invalid(parsed.error);
  await db
    .insert(schema.siteSetting)
    .values({ key, value: parsed.data })
    .onConflictDoUpdate({ target: schema.siteSetting.key, set: { value: parsed.data, updatedAt: new Date() } });
  updateTag("site");
  return { ok: true };
}
