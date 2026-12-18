import { z } from "zod";

export const PROJECT_SERVICES = ["Brand Identity", "Graphic Design", "Social Media Design", "Web Design"] as const;

const text = (max: number, msg = "Required.") => z.string().trim().min(1, { error: msg }).max(max);

export const projectSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { error: "Lowercase letters, numbers and dashes only." }),
  client: text(80),
  title: text(120),
  year: z.string().trim().regex(/^\d{4}$/, { error: "Four-digit year." }),
  services: z.array(z.enum(PROJECT_SERVICES)).min(1, { error: "Pick at least one." }),
  summary: text(220),
  challenge: text(1200),
  approach: z.array(z.object({ text: text(240) })).min(1, { error: "Add at least one step." }).max(8),
  results: z
    .array(z.object({ value: text(12), label: text(60) }))
    .min(1, { error: "Add at least one result." })
    .max(4),
  coverMediaId: z.uuid({ error: "Choose a cover image." }),
  galleryMediaIds: z.array(z.uuid()).max(12),
  published: z.boolean(),
});

export type ProjectInput = z.infer<typeof projectSchema>;

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
