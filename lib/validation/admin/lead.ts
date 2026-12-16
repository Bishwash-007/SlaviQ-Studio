import { z } from "zod";

export const LEAD_STATUSES = ["new", "contacted", "qualified", "won", "lost"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const leadStatusSchema = z.object({ id: z.uuid(), status: z.enum(LEAD_STATUSES) });
export const leadNoteSchema = z.object({
  leadId: z.uuid(),
  body: z.string().trim().min(1, { error: "Write something first." }).max(2000),
});
