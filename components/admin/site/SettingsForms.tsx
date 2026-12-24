"use client";

import { useState, type ReactNode } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { saveSetting } from "@/app/admin/site/actions";
import {
  clientsFormSchema,
  contactInfoSchema,
  hireLinksFormSchema,
  statsFormSchema,
  stepsFormSchema,
  type SiteSettings,
} from "@/lib/validation/admin/site";
import { Button, Field, Panel, PanelHeader, inputClass, cx } from "@/components/admin/ui";
import { Icon } from "@/components/admin/icons";
import { FormStatus } from "@/components/admin/FormStatus";

export type Status = { kind: "saved" | "error"; text: string } | null;

export function Section({ title, description, status, busy, dirty, children, onSubmit }: {
  title: string;
  description: string;
  status: Status;
  busy: boolean;
  dirty: boolean;
  children: ReactNode;
  onSubmit: () => void;
}) {
  return (
    <Panel>
      <form onSubmit={(e) => (e.preventDefault(), onSubmit())} noValidate>
        <PanelHeader title={title} description={description} />
        <div className="grid gap-3 p-5">{children}</div>
        <div className="flex items-center justify-end gap-3 border-t border-line px-5 py-3">
          <FormStatus status={status} />
          <Button type="submit" variant="primary" size="sm" disabled={busy || !dirty}>
            {busy ? "Saving…" : "Save"}
          </Button>
        </div>
      </form>
    </Panel>
  );
}

export const RemoveBtn = ({ onClick, disabled, label }: { onClick: () => void; disabled?: boolean; label: string }) => (
  <Button variant="ghost" size="sm" className="h-auto" onClick={onClick} disabled={disabled} aria-label={label}>
    <Icon name="trash" width={15} height={15} />
  </Button>
);
export const AddBtn = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => (
  <Button size="sm" variant="ghost" className="justify-self-start" onClick={onClick}>
    <Icon name="plus" width={14} height={14} /> {children}
  </Button>
);

export async function persist<K extends keyof SiteSettings>(key: K, value: SiteSettings[K], setStatus: (s: Status) => void) {
  const res = await saveSetting(key, value);
  setStatus(res.ok ? { kind: "saved", text: "Saved" } : { kind: "error", text: res.error });
  return res.ok;
}

export function StatsForm({ initial }: { initial: SiteSettings["stats"] }) {
  const [status, setStatus] = useState<Status>(null);
  const { register, control, handleSubmit, reset, formState } = useForm<z.input<typeof statsFormSchema>, unknown, z.output<typeof statsFormSchema>>({
    resolver: zodResolver(statsFormSchema),
    defaultValues: { items: initial },
  });
  const items = useFieldArray({ control, name: "items" });
  const e = formState.errors.items;
  return (
    <Section
      title="Results"
      description="The counting numbers on the home and About pages."
      status={status}
      busy={formState.isSubmitting}
      dirty={formState.isDirty}
      onSubmit={handleSubmit(async (v) => (await persist("stats", v.items, setStatus)) && reset(v))}
    >
      <div className="hidden grid-cols-[90px_70px_80px_1fr_auto] gap-2 text-[12px] text-mute sm:grid">
        <span>Number</span>
        <span>Suffix</span>
        <span>Decimals</span>
        <span>Label</span>
        <span className="w-8" />
      </div>
      {items.fields.map((f, i) => (
        <div key={f.id} className="grid grid-cols-[1fr_1fr_1fr] gap-2 sm:grid-cols-[90px_70px_80px_1fr_auto]">
          <input aria-label={`Stat ${i + 1} number`} type="number" step="any" className={inputClass} aria-invalid={!!e?.[i]?.value} {...register(`items.${i}.value`, { valueAsNumber: true })} />
          <input aria-label={`Stat ${i + 1} suffix`} placeholder="%, ×" className={inputClass} {...register(`items.${i}.suffix`)} />
          <select aria-label={`Stat ${i + 1} decimals`} className={cx(inputClass, "py-0")} {...register(`items.${i}.decimals`, { valueAsNumber: true })}>
            <option value={0}>0</option>
            <option value={1}>1</option>
            <option value={2}>2</option>
          </select>
          <input aria-label={`Stat ${i + 1} label`} className={cx(inputClass, "col-span-2 sm:col-span-1")} aria-invalid={!!e?.[i]?.label} {...register(`items.${i}.label`)} />
          <RemoveBtn onClick={() => items.remove(i)} disabled={items.fields.length === 1} label={`Remove stat ${i + 1}`} />
        </div>
      ))}
      {items.fields.length < 6 && <AddBtn onClick={() => items.append({ value: 0, suffix: "", decimals: 0, label: "" })}>Add stat</AddBtn>}
    </Section>
  );
}

export function ClientsForm({ initial }: { initial: SiteSettings["clients"] }) {
  const [status, setStatus] = useState<Status>(null);
  const { register, control, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(clientsFormSchema),
    defaultValues: { items: initial.map((name) => ({ name })) },
  });
  const items = useFieldArray({ control, name: "items" });
  return (
    <Section
      title="Clients"
      description="Names in the scrolling marquee."
      status={status}
      busy={formState.isSubmitting}
      dirty={formState.isDirty}
      onSubmit={handleSubmit(async (v) => (await persist("clients", v.items.map((x) => x.name), setStatus)) && reset(v))}
    >
      <div className="grid gap-2 sm:grid-cols-2">
        {items.fields.map((f, i) => (
          <div key={f.id} className="flex gap-2">
            <input aria-label={`Client ${i + 1}`} className={inputClass} aria-invalid={!!formState.errors.items?.[i]?.name} {...register(`items.${i}.name`)} />
            <RemoveBtn onClick={() => items.remove(i)} disabled={items.fields.length === 1} label={`Remove client ${i + 1}`} />
          </div>
        ))}
      </div>
      {items.fields.length < 30 && <AddBtn onClick={() => items.append({ name: "" })}>Add client</AddBtn>}
    </Section>
  );
}

export function StepsForm({ initial }: { initial: SiteSettings["steps"] }) {
  const [status, setStatus] = useState<Status>(null);
  const { register, control, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(stepsFormSchema),
    defaultValues: { items: initial },
  });
  const items = useFieldArray({ control, name: "items" });
  const e = formState.errors.items;
  return (
    <Section
      title="Process"
      description="The steps in the home page Process section."
      status={status}
      busy={formState.isSubmitting}
      dirty={formState.isDirty}
      onSubmit={handleSubmit(async (v) => (await persist("steps", v.items, setStatus)) && reset(v))}
    >
      {items.fields.map((f, i) => (
        <div key={f.id} className="grid gap-2 sm:grid-cols-[160px_1fr_auto]">
          <input aria-label={`Step ${i + 1} name`} className={inputClass} aria-invalid={!!e?.[i]?.step} {...register(`items.${i}.step`)} />
          <textarea aria-label={`Step ${i + 1} description`} rows={2} className={inputClass} aria-invalid={!!e?.[i]?.body} {...register(`items.${i}.body`)} />
          <RemoveBtn onClick={() => items.remove(i)} disabled={items.fields.length === 1} label={`Remove step ${i + 1}`} />
        </div>
      ))}
      {items.fields.length < 6 && <AddBtn onClick={() => items.append({ step: "", body: "" })}>Add step</AddBtn>}
    </Section>
  );
}

export function ContactForm({ initial }: { initial: SiteSettings["contact"] }) {
  const [status, setStatus] = useState<Status>(null);
  const { register, control, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(contactInfoSchema),
    defaultValues: initial,
  });
  const socials = useFieldArray({ control, name: "socials" });
  const e = formState.errors;
  return (
    <Section
      title="Contact details"
      description="Shown in the footer, menu and Contact page."
      status={status}
      busy={formState.isSubmitting}
      dirty={formState.isDirty}
      onSubmit={handleSubmit(async (v) => (await persist("contact", v, setStatus)) && reset(v))}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Public email" htmlFor="c-email" error={e.email?.message}>
          <input id="c-email" type="email" className={inputClass} aria-invalid={!!e.email} {...register("email")} />
        </Field>
        <Field label="Location" htmlFor="c-location" error={e.location?.message}>
          <input id="c-location" className={inputClass} aria-invalid={!!e.location} {...register("location")} />
        </Field>
      </div>
      <p className="mt-2 text-[13px] font-medium text-bone/90">Social links</p>
      {socials.fields.map((f, i) => (
        <div key={f.id} className="grid grid-cols-[130px_1fr_auto] gap-2">
          <input aria-label={`Social ${i + 1} label`} placeholder="Instagram" className={inputClass} aria-invalid={!!e.socials?.[i]?.label} {...register(`socials.${i}.label`)} />
          <input aria-label={`Social ${i + 1} URL`} placeholder="https://" className={inputClass} aria-invalid={!!e.socials?.[i]?.href} {...register(`socials.${i}.href`)} />
          <RemoveBtn onClick={() => socials.remove(i)} label={`Remove social ${i + 1}`} />
        </div>
      ))}
      {socials.fields.some((_, i) => e.socials?.[i]?.href) && <p className="text-[13px] text-red-300">Use full URLs that start with https://</p>}
      {socials.fields.length < 8 && <AddBtn onClick={() => socials.append({ label: "", href: "" })}>Add link</AddBtn>}
    </Section>
  );
}

export function HireLinksForm({ initial }: { initial: SiteSettings["hireLinks"] }) {
  const [status, setStatus] = useState<Status>(null);
  const { register, control, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(hireLinksFormSchema),
    defaultValues: { items: initial },
  });
  const items = useFieldArray({ control, name: "items" });
  const e = formState.errors.items;
  return (
    <Section
      title="Hire buttons"
      description="Floating buttons in the corner of the home page. The first one is highlighted. Remove them all to hide them."
      status={status}
      busy={formState.isSubmitting}
      dirty={formState.isDirty}
      onSubmit={handleSubmit(async (v) => (await persist("hireLinks", v.items, setStatus)) && reset(v))}
    >
      {items.fields.map((f, i) => (
        <div key={f.id} className="grid grid-cols-[180px_1fr_auto] gap-2">
          <input aria-label={`Button ${i + 1} text`} placeholder="Hire us on Contra" className={inputClass} aria-invalid={!!e?.[i]?.label} {...register(`items.${i}.label`)} />
          <input aria-label={`Button ${i + 1} URL`} placeholder="https://" className={inputClass} aria-invalid={!!e?.[i]?.href} {...register(`items.${i}.href`)} />
          <RemoveBtn onClick={() => items.remove(i)} label={`Remove button ${i + 1}`} />
        </div>
      ))}
      {items.fields.some((_, i) => e?.[i]?.href) && <p className="text-[13px] text-red-300">Use full URLs that start with https://</p>}
      {items.fields.length === 0 && <p className="text-[13px] text-mute">No buttons, so nothing floats on the home page.</p>}
      {items.fields.length < 4 && <AddBtn onClick={() => items.append({ label: "", href: "" })}>Add button</AddBtn>}
    </Section>
  );
}
