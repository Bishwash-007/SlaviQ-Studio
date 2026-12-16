"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authClient } from "@/lib/auth-client";
import { Button, Field, Panel, PanelHeader, inputClass } from "@/components/admin/ui";
import { FormStatus } from "@/components/admin/FormStatus";

type Status = { kind: "saved" | "error"; text: string } | null;

const nameSchema = z.object({ name: z.string().trim().min(2, { error: "At least 2 characters." }).max(80) });

export function NameForm({ name }: { name: string }) {
  const router = useRouter();
  const [status, setStatus] = useState<Status>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({ resolver: zodResolver(nameSchema), defaultValues: { name } });

  const onSubmit = handleSubmit(async (values) => {
    setStatus(null);
    const { error } = await authClient.updateUser({ name: values.name });
    if (error) return setStatus({ kind: "error", text: error.message ?? "Couldn't save your name." });
    reset(values);
    setStatus({ kind: "saved", text: "Saved" });
    router.refresh();
  });

  return (
    <Panel>
      <PanelHeader title="Your name" description="Shown to the team on notes and in the sidebar." />
      <form onSubmit={onSubmit} noValidate className="grid gap-4 p-5">
        <Field label="Name" htmlFor="profile-name" error={errors.name?.message}>
          <input id="profile-name" autoComplete="name" className={inputClass} aria-invalid={!!errors.name} {...register("name")} />
        </Field>
        <div className="flex items-center justify-end gap-3">
          <FormStatus status={status} />
          <Button type="submit" variant="primary" size="sm" disabled={isSubmitting || !isDirty}>
            {isSubmitting ? "Saving…" : "Save"}
          </Button>
        </div>
      </form>
    </Panel>
  );
}

const passwordSchema = z
  .object({
    current: z.string().min(1, { error: "Enter your current password." }),
    next: z.string().min(10, { error: "At least 10 characters." }).max(128),
    confirm: z.string(),
  })
  .refine((v) => v.next === v.confirm, { error: "Passwords don't match.", path: ["confirm"] })
  .refine((v) => v.next !== v.current, { error: "Choose a different password.", path: ["next"] });

export function PasswordForm() {
  const [status, setStatus] = useState<Status>(null);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(passwordSchema), defaultValues: { current: "", next: "", confirm: "" } });

  const onSubmit = handleSubmit(async (values) => {
    setStatus(null);
    const { error } = await authClient.changePassword({
      currentPassword: values.current,
      newPassword: values.next,
      // Signs out every other browser, in case the old password leaked.
      revokeOtherSessions: true,
    });
    if (error) {
      if (error.status === 400 || error.code === "INVALID_PASSWORD") setError("current", { message: "That's not your current password." });
      else setStatus({ kind: "error", text: error.status === 429 ? "Too many attempts. Wait a minute." : (error.message ?? "Couldn't change your password.") });
      return;
    }
    reset();
    setStatus({ kind: "saved", text: "Password changed. Other devices were signed out." });
  });

  return (
    <Panel>
      <PanelHeader title="Password" description="Changing it signs you out everywhere else." />
      <form onSubmit={onSubmit} noValidate className="grid gap-4 p-5">
        <Field label="Current password" htmlFor="pw-current" error={errors.current?.message}>
          <input id="pw-current" type="password" autoComplete="current-password" className={inputClass} aria-invalid={!!errors.current} {...register("current")} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="New password" htmlFor="pw-next" error={errors.next?.message} hint="At least 10 characters.">
            <input id="pw-next" type="password" autoComplete="new-password" className={inputClass} aria-invalid={!!errors.next} {...register("next")} />
          </Field>
          <Field label="Confirm new password" htmlFor="pw-confirm" error={errors.confirm?.message}>
            <input id="pw-confirm" type="password" autoComplete="new-password" className={inputClass} aria-invalid={!!errors.confirm} {...register("confirm")} />
          </Field>
        </div>
        <div className="flex items-center justify-end gap-3">
          <FormStatus status={status} />
          <Button type="submit" variant="primary" size="sm" disabled={isSubmitting}>
            {isSubmitting ? "Saving…" : "Change password"}
          </Button>
        </div>
      </form>
    </Panel>
  );
}
