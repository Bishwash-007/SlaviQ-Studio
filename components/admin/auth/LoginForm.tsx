"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authClient } from "@/lib/auth-client";
import { Button, Field, inputClass } from "@/components/admin/ui";

const loginSchema = z.object({
  email: z.email({ error: "Enter your email." }),
  password: z.string().min(1, { error: "Enter your password." }),
});
const forgotSchema = z.object({ email: z.email({ error: "Enter your email." }) });

const NOTICES: Record<string, string> = {
  access: "That account doesn't have admin access.",
  reset: "Password saved. Sign in with your new password.",
};

/** Only allow redirects back into the admin. */
function safeNext(next: string | null) {
  return next && /^\/admin(\/|$)/.test(next) ? next : "/admin";
}

export function LoginForm() {
  const params = useSearchParams();
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const notice = NOTICES[params.get("error") ?? ""] ?? NOTICES[params.get("reset") ? "reset" : ""];

  return mode === "login" ? (
    <SignIn next={safeNext(params.get("next"))} notice={notice} onForgot={() => setMode("forgot")} />
  ) : (
    <Forgot onBack={() => setMode("login")} />
  );
}

function SignIn({ next, notice, onForgot }: { next: string; notice?: string; onForgot: () => void }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    const { error } = await authClient.signIn.email(values);
    if (error) {
      setError(
        error.status === 429
          ? "Too many attempts. Wait a minute and try again."
          : error.status === 401
            ? "Wrong email or password."
            : // Config problems (e.g. INVALID_ORIGIN when BETTER_AUTH_URL doesn't match the site) must not pass as a bad password.
              `Sign-in failed: ${error.message || error.statusText || `error ${error.status}`}`,
      );
      return;
    }
    router.replace(next);
    router.refresh();
  });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      {notice && <p className="rounded-md border border-line bg-ink-2 px-3 py-2.5 text-sm text-bone/90">{notice}</p>}
      <Field label="Email" htmlFor="email" error={errors.email?.message}>
        <input id="email" type="email" autoComplete="email" autoFocus className={inputClass} aria-invalid={!!errors.email} {...register("email")} />
      </Field>
      <Field label="Password" htmlFor="password" error={errors.password?.message}>
        <input id="password" type="password" autoComplete="current-password" className={inputClass} aria-invalid={!!errors.password} {...register("password")} />
      </Field>
      {error && (
        <p role="alert" className="text-sm text-red-300">
          {error}
        </p>
      )}
      <Button type="submit" variant="primary" disabled={isSubmitting} className="mt-1 w-full">
        {isSubmitting ? "Signing in…" : "Sign in"}
      </Button>
      <button type="button" onClick={onForgot} className="justify-self-start text-sm text-mute underline-offset-4 hover:text-bone hover:underline">
        Forgot your password?
      </button>
    </form>
  );
}

function Forgot({ onBack }: { onBack: () => void }) {
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(forgotSchema) });

  const onSubmit = handleSubmit(async ({ email }) => {
    // Same answer whether or not the account exists, so emails can't be probed.
    await authClient.requestPasswordReset({ email, redirectTo: "/reset-password" });
    setSent(true);
  });

  if (sent) {
    return (
      <div className="grid gap-5">
        <p className="text-sm text-bone/90">If that email has an admin account, a reset link is on its way. It works for 48 hours.</p>
        <Button onClick={onBack}>Back to sign in</Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      <p className="text-sm text-mute">Enter your email and we&apos;ll send you a link to choose a new password.</p>
      <Field label="Email" htmlFor="forgot-email" error={errors.email?.message}>
        <input id="forgot-email" type="email" autoComplete="email" autoFocus className={inputClass} aria-invalid={!!errors.email} {...register("email")} />
      </Field>
      <Button type="submit" variant="primary" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Sending…" : "Send reset link"}
      </Button>
      <button type="button" onClick={onBack} className="justify-self-start text-sm text-mute underline-offset-4 hover:text-bone hover:underline">
        Back to sign in
      </button>
    </form>
  );
}
