import "server-only";
import { eq } from "drizzle-orm";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { db, schema } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { ac, roles } from "@/lib/permissions";
import { inviteEmail, resetEmail } from "@/emails/auth";

export const INVITE_TTL_SECONDS = 60 * 60 * 48;

/*
 * Better Auth catches and logs errors thrown by sendResetPassword, so the
 * caller of requestPasswordReset always sees success. Failures are parked
 * here so invite actions can report them (see takeMailFailure).
 */
const mailFailures = new Map<string, string>();

/** The send error for this address from the last requestPasswordReset call, if any. */
export function takeMailFailure(email: string) {
  const failure = mailFailures.get(email.toLowerCase());
  mailFailures.delete(email.toLowerCase());
  return failure;
}

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "pg", schema }),
  // Dev tunnels (ngrok) need to be trusted to sign in through them.
  trustedOrigins: process.env.NODE_ENV === "development" ? ["https://*.ngrok-free.app"] : [],
  emailAndPassword: {
    enabled: true,
    // Invite-only: accounts are created by admins from the Team page.
    disableSignUp: true,
    minPasswordLength: 10,
    // Long enough for invite links; also applies to ordinary resets.
    resetPasswordTokenExpiresIn: INVITE_TTL_SECONDS,
    revokeSessionsOnPasswordReset: true,
    // Choosing a password from an emailed link proves the address works; it also
    // marks an invite as accepted on the Team page.
    async onPasswordReset({ user }) {
      await db.update(schema.user).set({ emailVerified: true }).where(eq(schema.user.id, user.id));
    },
    async sendResetPassword({ user, url }) {
      // Invites go through the same reset flow, tagged via the callback URL.
      const isInvite = decodeURIComponent(url).includes("invite=1");
      const mail = isInvite ? inviteEmail(user.name, url) : resetEmail(url);
      mailFailures.delete(user.email.toLowerCase());
      try {
        await sendEmail({ to: user.email, ...mail });
      } catch (err) {
        mailFailures.set(user.email.toLowerCase(), err instanceof Error ? err.message : String(err));
        throw err;
      }
    },
  },
  // Stored in Postgres so limits hold across serverless instances (memory doesn't).
  rateLimit: {
    enabled: process.env.NODE_ENV === "production",
    storage: "database",
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
      "/request-password-reset": { window: 300, max: 3 },
    },
  },
  // No cookie cache: every request checks the session row, so suspending,
  // removing or changing a password takes effect immediately. (The cache can
  // re-sign itself from the cookie and keep a revoked session alive.)
  plugins: [
    admin({ ac, roles, defaultRole: "editor", adminRoles: ["admin"] }),
    // Must be last: lets server actions set auth cookies.
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
