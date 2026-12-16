import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import type { Role } from "@/lib/permissions";

export type AdminUser = { id: string; name: string; email: string; role: Role };

/**
 * The signed-in teammate, or a redirect to /login. Call this at the top of
 * every admin page component and every admin server action: proxy.ts only
 * checks that a cookie exists.
 */
export const requireUser = cache(async (): Promise<AdminUser> => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const { id, name, email, role, banned } = session.user;
  if (banned || (role !== "admin" && role !== "editor")) redirect("/login?error=access");
  return { id, name, email, role };
});

export async function requireAdmin(): Promise<AdminUser> {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/admin?error=forbidden");
  return user;
}
