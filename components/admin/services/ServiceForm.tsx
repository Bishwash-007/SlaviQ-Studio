"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useFieldArray, useForm, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { deleteService, saveService } from "@/app/admin/services/actions";
import { serviceSchema, type ServiceInput } from "@/lib/validation/admin/service";
import { slugify } from "@/lib/validation/admin/project";
import { Button, Field, Panel, PanelHeader, inputClass } from "@/components/admin/ui";
import { Icon } from "@/components/admin/icons";
import { FormStatus } from "@/components/admin/FormStatus";

export function ServiceForm({ id, initial, canDelete }: { id: string | null; initial: ServiceInput; canDelete: boolean }) {
  const router = useRouter();
  const [status, setStatus] = useState<{ kind: "saved" | "error"; text: string } | null>(null);
  const [deleting, startDelete] = useTransition();
  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ServiceInput>({ resolver: zodResolver(serviceSchema), defaultValues: initial });
  const deliverables = useFieldArray({ control, name: "deliverables" });

  const onSubmit = handleSubmit(async (values) => {
    setStatus(null);
    const res = await saveService(id, values);
    if (!res.ok) {
      for (const [k, msgs] of Object.entries(res.fieldErrors ?? {})) if (msgs?.[0]) setError(k as FieldPath<ServiceInput>, { message: msgs[0] });
      setStatus({ kind: "error", text: res.error });
      return;
    }
    reset(values);
    if (!id) router.replace(`/admin/services/${res.data.id}`);
    else setStatus({ kind: "saved", text: "Saved. The site is updated." });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-3 lg:grid-cols-[1fr_280px]">
      <Panel>
        <div className="grid gap-5 p-5 sm:grid-cols-2">
          <Field label="Name" htmlFor="title" error={errors.title?.message}>
            <input
              id="title"
              className={inputClass}
              aria-invalid={!!errors.title}
              {...register("title", { onChange: (e) => !id && setValue("slug", slugify(e.target.value)) })}
            />
          </Field>
          <Field label="Anchor" htmlFor="slug" error={errors.slug?.message} hint="Used for /services#anchor links.">
            <input id="slug" className={inputClass} aria-invalid={!!errors.slug} {...register("slug")} />
          </Field>
          <Field label="One-liner" htmlFor="short" error={errors.short?.message} className="sm:col-span-2">
            <input id="short" className={inputClass} aria-invalid={!!errors.short} {...register("short")} />
          </Field>
          <Field label="Description" htmlFor="body" error={errors.body?.message} className="sm:col-span-2">
            <textarea id="body" rows={5} className={inputClass} aria-invalid={!!errors.body} {...register("body")} />
          </Field>
          <fieldset className="grid gap-2 sm:col-span-2">
            <legend className="mb-1.5 text-[13px] font-medium text-bone/90">Deliverables</legend>
            {deliverables.fields.map((f, i) => (
              <div key={f.id} className="flex gap-2">
                <input aria-label={`Deliverable ${i + 1}`} className={inputClass} aria-invalid={!!errors.deliverables?.[i]?.text} {...register(`deliverables.${i}.text`)} />
                <Button variant="ghost" size="sm" className="h-auto" disabled={deliverables.fields.length === 1} onClick={() => deliverables.remove(i)} aria-label={`Remove deliverable ${i + 1}`}>
                  <Icon name="trash" width={15} height={15} />
                </Button>
              </div>
            ))}
            {deliverables.fields.length < 12 && (
              <Button size="sm" variant="ghost" className="justify-self-start" onClick={() => deliverables.append({ text: "" })}>
                <Icon name="plus" width={14} height={14} /> Add deliverable
              </Button>
            )}
          </fieldset>
        </div>
      </Panel>
      <div className="grid content-start gap-3">
        <Panel>
          <PanelHeader title={id ? "Save" : "Create"} />
          <div className="grid gap-3 p-5">
            <FormStatus status={status} />
            <Button type="submit" variant="primary" disabled={isSubmitting || (!isDirty && Boolean(id))}>
              {isSubmitting ? "Saving…" : id ? "Save changes" : "Create service"}
            </Button>
          </div>
        </Panel>
        {id && canDelete && (
          <Button
            variant="danger"
            size="sm"
            disabled={deleting}
            onClick={() => {
              if (!confirm("Delete this service? It disappears from the site.")) return;
              startDelete(async () => {
                await deleteService(id);
              });
            }}
          >
            {deleting ? "Deleting…" : "Delete service"}
          </Button>
        )}
      </div>
    </form>
  );
}
