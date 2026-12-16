import { z } from "zod";

const text = (max: number, msg = "Required.") => z.string().trim().min(1, { error: msg }).max(max);

export const statsSchema = z
  .array(
    z.object({
      value: z.number({ error: "Enter a number." }).min(0),
      suffix: z.string().trim().max(4),
      decimals: z.number().int().min(0).max(2),
      label: text(80),
    }),
  )
  .min(1)
  .max(6);

export const clientsSchema = z.array(text(40)).min(1).max(30);

export const stepsSchema = z
  .array(z.object({ step: text(24), body: text(240) }))
  .min(1)
  .max(6);

export const contactInfoSchema = z.object({
  email: z.email({ error: "That email doesn't look right." }),
  location: text(80),
  socials: z
    .array(z.object({ label: text(30), href: z.url({ error: "Use a full URL (https://…)." }) }))
    .max(8),
});

/** Every site_setting row: key → schema of its jsonb value. */
export const siteSettingSchemas = {
  stats: statsSchema,
  clients: clientsSchema,
  steps: stepsSchema,
  contact: contactInfoSchema,
} as const;

export type SiteSettingKey = keyof typeof siteSettingSchemas;
export type SiteSettings = { [K in SiteSettingKey]: z.infer<(typeof siteSettingSchemas)[K]> };

/** Form wrappers (RHF works on objects, not bare arrays). */
export const statsFormSchema = z.object({ items: statsSchema });
export const clientsFormSchema = z.object({ items: z.array(z.object({ name: text(40) })).min(1).max(30) });
export const stepsFormSchema = z.object({ items: stepsSchema });
