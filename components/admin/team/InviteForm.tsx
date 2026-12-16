"use client";

import { useState } from "react";
import { useForm, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { inviteMember } from "@/app/admin/team/actions";
import { inviteSchema, type InviteInput } from "@/lib/validation/admin/team";
import { Button, Field, Panel, PanelHeader, cx, inputClass } from "@/components/admin/ui";
import { FormStatus } from "@/components/admin/FormStatus";

export function InviteForm({ testSender }: { testSender: boolean }) {
  const [status, setStatus] = useState<{ kind: "saved" | "error"; text: string } | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<InviteInput>({ resolver: zodResolver(inviteSchema), defaultValues: { name: "", email: "", role: "editor" } });

  const onSubmit = handleSubmit(async (values) => {
    setStatus(null);
    const res = await inviteMember(values);
    if (!res.ok) {
      for (const [k, msgs] of Object.entries(res.fieldErrors ?? {})) if (msgs?.[0]) setError(k as FieldPath<InviteInput>, { message: msgs[0] });
      setStatus({ kind: "error", text: res.error });
      return;
    }
    reset();
    setStatus({ kind: "saved", text: `Invite sent to ${values.email}.` });
  });

  return (
    <Panel>
      <PanelHeader
        title="Invite a teammate"
        description={
          testSender
            ? "Heads up: email uses Resend's test sender, which only delivers to your own Resend address until a domain is verified."
            : "They'll get an email to set their password. The link works for 48 hours."
        }
      />
      <form onSubmit={onSubmit} noValidate className="grid gap-4 p-5 sm:grid-cols-[1fr_1fr_140px_auto] sm:items-start">
        <Field label="Name" htmlFor="inv-name" error={errors.name?.message}>
          <input id="inv-name" className={inputClass} aria-invalid={!!errors.name} {...register("name")} />
        </Field>
        <Field label="Email" htmlFor="inv-email" error={errors.email?.message}>
          <input id="inv-email" type="email" className={inputClass} aria-invalid={!!errors.email} {...register("email")} />
        </Field>
        <Field label="Role" htmlFor="inv-role">
          <select id="inv-role" className={cx(inputClass, "h-[38px] py-0")} {...register("role")}>
            <option value="editor">Editor</option>
            <option value="admin">Admin</option>
          </select>
        </Field>
        <Button type="submit" variant="primary" disabled={isSubmitting} className="sm:mt-[26px]">
          {isSubmitting ? "Sending…" : "Send invite"}
        </Button>
        <div className="sm:col-span-4">
          <FormStatus status={status} />
        </div>
      </form>
    </Panel>
  );
}
