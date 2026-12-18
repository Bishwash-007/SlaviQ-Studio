import { z } from "zod";

export const SERVICE_OPTIONS = ["Brand Identity", "Graphic Design", "Social Media Design", "Web Design", "Not sure yet"] as const;
export const BUDGET_OPTIONS = ["Under $10k", "$10k – $25k", "$25k – $50k", "$50k+", "Let's discuss"] as const;

/** Shared by the client form (React Hook Form) and the server action. */
export const contactSchema = z.object({
  name: z.string().trim().min(2, { error: "Tell us your name." }).max(80),
  email: z.email({ error: "That email doesn't look right." }).max(160),
  company: z.string().trim().max(120).optional(),
  services: z.array(z.enum(SERVICE_OPTIONS)).min(1, { error: "Pick at least one." }),
  budget: z.enum(BUDGET_OPTIONS, { error: "Choose a rough budget." }),
  message: z
    .string()
    .trim()
    .min(20, { error: "A little more detail, please (20 characters minimum)." })
    .max(2000, { error: "Keep it under 2000 characters." }),
  /** Honeypot: real people never see or fill this. */
  website: z.string().max(0).optional(),
  /** Timestamp of when the form was rendered, used to catch instant bot submits. */
  startedAt: z.number(),
});

export type ContactInput = z.infer<typeof contactSchema>;

export type ContactResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: Partial<Record<keyof ContactInput, string[]>> };
