import { z } from "zod";
import { ROLES } from "@/lib/permissions";

export const inviteSchema = z.object({
  name: z.string().trim().min(2, { error: "Their name, please." }).max(80),
  email: z.email({ error: "That email doesn't look right." }),
  role: z.enum(ROLES as [string, ...string[]]),
});
export type InviteInput = z.infer<typeof inviteSchema>;
