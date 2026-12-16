"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authClient } from "@/lib/auth-client";
import { Button, Field, buttonClass, inputClass } from "@/components/admin/ui";

const schema = z
  .object({
    password: z.string().min(10, { error: "At least 10 characters." }).max(128),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { error: "Passwords don't match.", path: ["confirm"] });

export function ResetForm() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token");
  const invite = params.get("invite") === "1";
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  if (!token || params.get("error")) {
    return (
      <div className="grid gap-5">
        <p className="text-sm text-bone/90">This link has expired or was already used. Ask for a new one from the sign-in page.</p>
        <Link href="/login" className={buttonClass("secondary")}>
          Go to sign in
        </Link>
      </div>
    );
  }

  const onSubmit = handleSubmit(async ({ password }) => {
    setError(null);
    const { error } = await authClient.resetPassword({ newPassword: password, token });
    if (error) {
      setError("This link has expired or was already used. Ask for a new one from the sign-in page.");
      return;
    }
    router.replace("/login?reset=1");
  });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      <Field label={invite ? "Choose a password" : "New password"} htmlFor="password" error={errors.password?.message} hint="At least 10 characters.">
        <input id="password" type="password" autoComplete="new-password" autoFocus className={inputClass} aria-invalid={!!errors.password} {...register("password")} />
      </Field>
      <Field label="Confirm password" htmlFor="confirm" error={errors.confirm?.message}>
        <input id="confirm" type="password" autoComplete="new-password" className={inputClass} aria-invalid={!!errors.confirm} {...register("confirm")} />
      </Field>
      {error && (
        <p role="alert" className="text-sm text-red-300">
          {error}
        </p>
      )}
      <Button type="submit" variant="primary" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Saving…" : invite ? "Activate account" : "Save password"}
      </Button>
    </form>
  );
}
