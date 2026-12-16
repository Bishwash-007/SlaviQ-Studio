import { z } from "zod";

export type ActionResult<T = undefined> =
  | ({ ok: true } & (T extends undefined ? object : { data: T }))
  | { ok: false; error: string; fieldErrors?: Record<string, string[] | undefined> };

/** Uniform failure for a Zod parse error. */
export function invalid(error: z.ZodError): { ok: false; error: string; fieldErrors: Record<string, string[] | undefined> } {
  return { ok: false, error: "Please check the highlighted fields.", fieldErrors: z.flattenError(error).fieldErrors };
}
