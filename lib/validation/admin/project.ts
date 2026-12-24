import { z } from "zod";

export const PROJECT_SERVICES = ["Social Media Design", "Branding", "Web Design", "Graphics Design"] as const;

const text = (max: number, msg = "Required.") => z.string().trim().min(1, { error: msg }).max(max);

/** Adds https:// when someone types "behance.net/…". Empty stays empty. */
export const normalizeUrl = (v: string) => {
  const t = v.trim();
  return t && !/^[a-z][a-z0-9+.-]*:/i.test(t) ? `https://${t}` : t;
};

const isWebUrl = (v: string) => {
  try {
    const u = new URL(v);
    return (u.protocol === "https:" || u.protocol === "http:") && u.hostname.includes(".");
  } catch {
    return false;
  }
};

export const projectSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2, { error: "Use at least 2 letters or numbers, e.g. northwind-coffee." })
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
  /** "" = no link. */
  externalUrl: z
    .string()
    .trim()
    .max(500)
    .transform(normalizeUrl)
    .refine((v) => v === "" || isWebUrl(v), { error: "That doesn't look like a web address, e.g. behance.net/gallery/…" }),
  published: z.boolean(),
});

export type ProjectInput = z.infer<typeof projectSchema>;

/**
 * Turns whatever was typed or pasted into a page address: a full link keeps only
 * its last part (https://…/work/my-project → my-project), then it's slugified.
 */
export const toSlug = (input: string) => {
  const last = input.trim().split(/[?#]/)[0]!.split("/").filter(Boolean).pop() ?? "";
  return slugify(last);
};

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
