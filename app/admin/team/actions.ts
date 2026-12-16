"use server";

import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { refresh } from "next/cache";
import { z } from "zod";
import { auth, takeMailFailure } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { requireAdmin } from "@/lib/dal";
import { invalid, type ActionResult } from "@/lib/admin/result";
import { inviteSchema } from "@/lib/validation/admin/team";
import { ROLES, type Role } from "@/lib/permissions";

const baseUrl = () => process.env.BETTER_AUTH_URL ?? "http://localhost:3000";

/** Sends the set-password email; returns the delivery error, if any. */
async function sendInvite(email: string) {
  await auth.api.requestPasswordReset({ body: { email, redirectTo: `${baseUrl()}/reset-password?invite=1` } });
  return takeMailFailure(email);
}

const undelivered = (detail: string) =>
  `The invite email couldn't be sent (${detail}). Fix email sending, then use "Resend invite".`;

const message = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong.");

export async function inviteMember(input: unknown): Promise<ActionResult> {
  await requireAdmin();
  const parsed = inviteSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { name, role } = parsed.data;
  const email = parsed.data.email.toLowerCase();
  const exists = await db.query.user.findFirst({ where: eq(schema.user.email, email), columns: { id: true } });
  if (exists) return { ok: false, error: "That person is already on the team.", fieldErrors: { email: ["Already on the team."] } };
  try {
    // Random password nobody knows; the invitee sets their own from the email.
    await auth.api.createUser({
      headers: await headers(),
      body: { email, name, role: role as Role, password: crypto.randomUUID() + crypto.randomUUID() },
    });
  } catch (err) {
    return { ok: false, error: message(err) };
  }
  refresh();
  const failure = await sendInvite(email);
  if (failure) return { ok: false, error: `${name} was added, but ${undelivered(failure).replace(/^The/, "the")}` };
  return { ok: true };
}

const target = z.object({ userId: z.string().min(1) });

/** Shared guard: admins can't lock themselves out by editing their own account. */
async function guard(input: unknown) {
  const me = await requireAdmin();
  const parsed = target.safeParse(input);
  if (!parsed.success) return { error: "Bad request." } as const;
  if (parsed.data.userId === me.id) return { error: "You can't change your own account here." } as const;
  return { userId: parsed.data.userId } as const;
}

export async function setMemberRole(input: unknown): Promise<ActionResult> {
  const g = await guard(input);
  if ("error" in g) return { ok: false, error: g.error! };
  const role = z.enum(ROLES as [Role, ...Role[]]).safeParse((input as { role?: unknown })?.role);
  if (!role.success) return { ok: false, error: "Unknown role." };
  try {
    await auth.api.setRole({ headers: await headers(), body: { userId: g.userId, role: role.data } });
  } catch (err) {
    return { ok: false, error: message(err) };
  }
  refresh();
  return { ok: true };
}

export async function setMemberBanned(input: unknown): Promise<ActionResult> {
  const g = await guard(input);
  if ("error" in g) return { ok: false, error: g.error! };
  const banned = (input as { banned?: unknown })?.banned === true;
  try {
    if (banned) await auth.api.banUser({ headers: await headers(), body: { userId: g.userId, banReason: "Access removed by an admin" } });
    else await auth.api.unbanUser({ headers: await headers(), body: { userId: g.userId } });
  } catch (err) {
    return { ok: false, error: message(err) };
  }
  refresh();
  return { ok: true };
}

export async function removeMember(input: unknown): Promise<ActionResult> {
  const g = await guard(input);
  if ("error" in g) return { ok: false, error: g.error! };
  try {
    await auth.api.removeUser({ headers: await headers(), body: { userId: g.userId } });
  } catch (err) {
    return { ok: false, error: message(err) };
  }
  refresh();
  return { ok: true };
}

export async function resendInvite(input: unknown): Promise<ActionResult> {
  const g = await guard(input);
  if ("error" in g) return { ok: false, error: g.error! };
  const u = await db.query.user.findFirst({ where: eq(schema.user.id, g.userId), columns: { email: true } });
  if (!u) return { ok: false, error: "That person no longer exists." };
  const failure = await sendInvite(u.email);
  return failure ? { ok: false, error: undelivered(failure) } : { ok: true };
}
