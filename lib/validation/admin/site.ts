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

/** Floating "hire us" buttons on the home page (Contra, Fiverr, …). Empty hides them. */
export const hireLinksSchema = z
  .array(z.object({ label: text(40), href: z.url({ error: "Use a full URL (https://…)." }) }))
  .max(4);

/* ---------- About page ---------- */

/** A media-library image, or null for the page's built-in photo. */
const imageId = z.uuid().nullable();

export const aboutIntroSchema = z.object({
  title: text(80),
  intro: text(500),
  imageId,
});

export const aboutValuesSchema = z.object({
  label: text(40),
  items: z.array(z.object({ title: text(40), body: text(240) })).min(1).max(8),
});

export const aboutTeamSchema = z.object({
  label: text(40),
  heading: text(80),
  roles: z.array(text(40)).min(1).max(16),
  imageId,
});

export const aboutTimelineSchema = z.object({
  heading: text(60),
  label: text(40),
  items: z.array(z.object({ year: text(20), title: text(60), body: text(240) })).min(1).max(10),
});

export const aboutPeopleSchema = z.object({
  label: text(40),
  heading: text(60),
  members: z
    .array(
      z.object({
        name: text(60, "Add a name."),
        role: text(60, "Add a role."),
        bio: z.string().trim().max(240),
        imageId,
      }),
    )
    .max(24),
});

/** Every site_setting row: key → schema of its jsonb value. */
export const siteSettingSchemas = {
  stats: statsSchema,
  clients: clientsSchema,
  steps: stepsSchema,
  contact: contactInfoSchema,
  hireLinks: hireLinksSchema,
  aboutIntro: aboutIntroSchema,
  aboutValues: aboutValuesSchema,
  aboutTeam: aboutTeamSchema,
  aboutTimeline: aboutTimelineSchema,
  aboutPeople: aboutPeopleSchema,
} as const;

/** Setting keys whose value may point at a media-library image. */
export const IMAGE_SETTING_KEYS = ["aboutIntro", "aboutTeam", "aboutPeople"] as const;

/** Every media id a setting value points at (its own imageId and its members'). */
export function settingImageIds(value: unknown): string[] {
  const v = value as { imageId?: unknown; members?: { imageId?: unknown }[] } | null;
  const ids = [v?.imageId, ...(Array.isArray(v?.members) ? v.members.map((m) => m?.imageId) : [])];
  return ids.filter((id): id is string => typeof id === "string");
}

export type SiteSettingKey = keyof typeof siteSettingSchemas;
export type SiteSettings = { [K in SiteSettingKey]: z.infer<(typeof siteSettingSchemas)[K]> };

/** Form wrappers (RHF works on objects, not bare arrays). */
export const statsFormSchema = z.object({ items: statsSchema });
export const clientsFormSchema = z.object({ items: z.array(z.object({ name: text(40) })).min(1).max(30) });
export const stepsFormSchema = z.object({ items: stepsSchema });
export const hireLinksFormSchema = z.object({ items: hireLinksSchema });
export const aboutTeamFormSchema = aboutTeamSchema.extend({
  roles: z.array(z.object({ name: text(40) })).min(1).max(16),
});
