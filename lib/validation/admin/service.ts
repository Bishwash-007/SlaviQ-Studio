import { z } from "zod";

const text = (max: number, msg = "Required.") => z.string().trim().min(1, { error: msg }).max(max);

export const serviceSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(40)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { error: "Lowercase letters, numbers and dashes only." }),
  title: text(40),
  short: text(120),
  body: text(800),
  deliverables: z.array(z.object({ text: text(60) })).min(1, { error: "Add at least one." }).max(12),
});

export type ServiceInput = z.infer<typeof serviceSchema>;
