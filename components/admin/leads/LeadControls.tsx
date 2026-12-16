"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { addLeadNote, deleteLead, setLeadStatus } from "@/app/admin/leads/actions";
import { LEAD_STATUSES, type LeadStatus } from "@/lib/validation/admin/lead";
import { STATUS_LABEL } from "@/components/admin/LeadStatusBadge";
import { Button, Field, inputClass, cx } from "@/components/admin/ui";

export function StatusSelect({ id, status }: { id: string; status: LeadStatus }) {
  const [value, setValue] = useState(status);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <Field label="Status" htmlFor="lead-status" error={error ?? undefined}>
      <select
        id="lead-status"
        value={value}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.value as LeadStatus;
          const prev = value;
          setValue(next);
          setError(null);
          start(async () => {
            const res = await setLeadStatus({ id, status: next });
            if (!res.ok) {
              setValue(prev);
              setError(res.error);
            }
          });
        }}
        className={cx(inputClass, "h-10 py-0")}
      >
        {LEAD_STATUSES.map((s) => (
          <option key={s} value={s}>
            {STATUS_LABEL[s]}
          </option>
        ))}
      </select>
    </Field>
  );
}

const noteForm = z.object({ body: z.string().trim().min(1, { error: "Write something first." }).max(2000) });

export function NoteForm({ leadId }: { leadId: string }) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(noteForm) });
  const onSubmit = handleSubmit(async ({ body }) => {
    const res = await addLeadNote({ leadId, body });
    if (res.ok) reset({ body: "" });
    else setError("body", { message: res.fieldErrors?.body?.[0] ?? res.error });
  });
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-3">
      <Field label="Add a note" htmlFor="note" error={errors.body?.message}>
        <textarea
          id="note"
          rows={3}
          placeholder="Called them, sending a proposal Friday…"
          className={inputClass}
          aria-invalid={!!errors.body}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) onSubmit();
          }}
          {...register("body")}
        />
      </Field>
      <Button type="submit" size="sm" disabled={isSubmitting} className="justify-self-end">
        {isSubmitting ? "Saving…" : "Save note"}
      </Button>
    </form>
  );
}

export function DeleteLead({ id, name }: { id: string; name: string }) {
  const [pending, start] = useTransition();
  return (
    <Button
      variant="danger"
      size="sm"
      disabled={pending}
      onClick={() => {
        if (!confirm(`Delete the brief from ${name}? This can't be undone.`)) return;
        start(async () => {
          await deleteLead(id);
        });
      }}
    >
      {pending ? "Deleting…" : "Delete lead"}
    </Button>
  );
}
