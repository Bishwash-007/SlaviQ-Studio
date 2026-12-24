"use client";

import Image from "next/image";
import { useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  aboutIntroSchema,
  aboutTeamFormSchema,
  aboutTimelineSchema,
  aboutValuesSchema,
  type SiteSettings,
} from "@/lib/validation/admin/site";
import { Button, Field, inputClass } from "@/components/admin/ui";
import { MediaPicker, type PickerMedia } from "@/components/admin/media/MediaPicker";
import { AddBtn, RemoveBtn, Section, persist, type Status } from "@/components/admin/site/SettingsForms";
import type { AboutImage } from "@/lib/content";

/**
 * Image chooser for a setting's imageId. null = the page's built-in photo,
 * which is shown as the preview so editors see what's live.
 */
function ImageChoice({
  label,
  value,
  onChange,
  media,
  fallback,
  aspect,
}: {
  label: string;
  value: string | null;
  onChange: (id: string | null) => void;
  media: PickerMedia[];
  fallback: AboutImage;
  aspect: string;
}) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(media);
  const chosen = value ? items.find((m) => m.id === value) : undefined;
  const shown = chosen ?? fallback;
  return (
    <div className="grid gap-2">
      <p className="text-[13px] font-medium text-bone/90">{label}</p>
      <div className="flex flex-wrap items-end gap-3">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={`relative w-56 overflow-hidden rounded-md border border-line bg-ink-3 hover:border-mute/60 ${aspect}`}
        >
          <Image src={shown.url} alt={shown.alt} fill sizes="224px" className="object-cover" />
        </button>
        <div className="grid gap-1.5">
          <Button size="sm" onClick={() => setOpen(true)}>
            Choose image
          </Button>
          {value && (
            <Button size="sm" variant="ghost" onClick={() => onChange(null)}>
              Use the default photo
            </Button>
          )}
        </div>
      </div>
      {!chosen && <p className="text-[12px] text-mute">Showing the built-in photo.</p>}
      <MediaPicker
        open={open}
        onClose={() => setOpen(false)}
        title={label}
        media={items}
        onMediaAdded={(m) => setItems((xs) => [m, ...xs])}
        selected={value ? [value] : []}
        onSelect={(ids) => {
          onChange(ids[0] ?? null);
          setOpen(false);
        }}
      />
    </div>
  );
}

export function IntroForm({ initial, media, fallback }: { initial: SiteSettings["aboutIntro"]; media: PickerMedia[]; fallback: AboutImage }) {
  const [status, setStatus] = useState<Status>(null);
  const { register, control, handleSubmit, reset, setValue, formState } = useForm({
    resolver: zodResolver(aboutIntroSchema),
    defaultValues: initial,
  });
  const imageId = useWatch({ control, name: "imageId" });
  const e = formState.errors;
  return (
    <Section
      title="Intro"
      description="The page title, the paragraph under it and the wide photo."
      status={status}
      busy={formState.isSubmitting}
      dirty={formState.isDirty}
      onSubmit={handleSubmit(async (v) => (await persist("aboutIntro", v, setStatus)) && reset(v))}
    >
      <Field label="Title" htmlFor="a-title" error={e.title?.message}>
        <input id="a-title" className={inputClass} aria-invalid={!!e.title} {...register("title")} />
      </Field>
      <Field label="Intro" htmlFor="a-intro" error={e.intro?.message}>
        <textarea id="a-intro" rows={4} className={inputClass} aria-invalid={!!e.intro} {...register("intro")} />
      </Field>
      <ImageChoice
        label="Wide photo"
        value={imageId}
        onChange={(id) => setValue("imageId", id, { shouldDirty: true })}
        media={media}
        fallback={fallback}
        aspect="aspect-[16/9]"
      />
    </Section>
  );
}

export function ValuesForm({ initial }: { initial: SiteSettings["aboutValues"] }) {
  const [status, setStatus] = useState<Status>(null);
  const { register, control, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(aboutValuesSchema),
    defaultValues: initial,
  });
  const items = useFieldArray({ control, name: "items" });
  const e = formState.errors;
  return (
    <Section
      title="Values"
      description="The grid of short statements under the photo."
      status={status}
      busy={formState.isSubmitting}
      dirty={formState.isDirty}
      onSubmit={handleSubmit(async (v) => (await persist("aboutValues", v, setStatus)) && reset(v))}
    >
      <Field label="Section label" htmlFor="v-label" error={e.label?.message}>
        <input id="v-label" className={inputClass} aria-invalid={!!e.label} {...register("label")} />
      </Field>
      {items.fields.map((f, i) => (
        <div key={f.id} className="grid gap-2 sm:grid-cols-[200px_1fr_auto]">
          <input aria-label={`Value ${i + 1} title`} placeholder="Title" className={inputClass} aria-invalid={!!e.items?.[i]?.title} {...register(`items.${i}.title`)} />
          <textarea aria-label={`Value ${i + 1} text`} rows={2} className={inputClass} aria-invalid={!!e.items?.[i]?.body} {...register(`items.${i}.body`)} />
          <RemoveBtn onClick={() => items.remove(i)} disabled={items.fields.length === 1} label={`Remove value ${i + 1}`} />
        </div>
      ))}
      {items.fields.length < 8 && <AddBtn onClick={() => items.append({ title: "", body: "" })}>Add value</AddBtn>}
    </Section>
  );
}

export function TeamForm({ initial, media, fallback }: { initial: SiteSettings["aboutTeam"]; media: PickerMedia[]; fallback: AboutImage }) {
  const [status, setStatus] = useState<Status>(null);
  const { register, control, handleSubmit, reset, setValue, formState } = useForm({
    resolver: zodResolver(aboutTeamFormSchema),
    defaultValues: { ...initial, roles: initial.roles.map((name) => ({ name })) },
  });
  const roles = useFieldArray({ control, name: "roles" });
  const imageId = useWatch({ control, name: "imageId" });
  const e = formState.errors;
  return (
    <Section
      title="Team"
      description="The heading, the list of skills and the tall photo."
      status={status}
      busy={formState.isSubmitting}
      dirty={formState.isDirty}
      onSubmit={handleSubmit(async (v) => (await persist("aboutTeam", { ...v, roles: v.roles.map((r) => r.name) }, setStatus)) && reset(v))}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Section label" htmlFor="t-label" error={e.label?.message}>
          <input id="t-label" className={inputClass} aria-invalid={!!e.label} {...register("label")} />
        </Field>
        <Field label="Heading" htmlFor="t-heading" error={e.heading?.message}>
          <input id="t-heading" className={inputClass} aria-invalid={!!e.heading} {...register("heading")} />
        </Field>
      </div>
      <p className="mt-2 text-[13px] font-medium text-bone/90">Skills</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {roles.fields.map((f, i) => (
          <div key={f.id} className="flex gap-2">
            <input aria-label={`Skill ${i + 1}`} className={inputClass} aria-invalid={!!e.roles?.[i]?.name} {...register(`roles.${i}.name`)} />
            <RemoveBtn onClick={() => roles.remove(i)} disabled={roles.fields.length === 1} label={`Remove skill ${i + 1}`} />
          </div>
        ))}
      </div>
      {roles.fields.length < 16 && <AddBtn onClick={() => roles.append({ name: "" })}>Add skill</AddBtn>}
      <ImageChoice
        label="Tall photo"
        value={imageId}
        onChange={(id) => setValue("imageId", id, { shouldDirty: true })}
        media={media}
        fallback={fallback}
        aspect="aspect-[4/5]"
      />
    </Section>
  );
}

export function TimelineForm({ initial }: { initial: SiteSettings["aboutTimeline"] }) {
  const [status, setStatus] = useState<Status>(null);
  const { register, control, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(aboutTimelineSchema),
    defaultValues: initial,
  });
  const items = useFieldArray({ control, name: "items" });
  const e = formState.errors;
  return (
    <Section
      title="Story"
      description="The sideways-scrolling timeline of cards."
      status={status}
      busy={formState.isSubmitting}
      dirty={formState.isDirty}
      onSubmit={handleSubmit(async (v) => (await persist("aboutTimeline", v, setStatus)) && reset(v))}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Heading" htmlFor="s-heading" error={e.heading?.message}>
          <input id="s-heading" className={inputClass} aria-invalid={!!e.heading} {...register("heading")} />
        </Field>
        <Field label="Section label" htmlFor="s-label" error={e.label?.message}>
          <input id="s-label" className={inputClass} aria-invalid={!!e.label} {...register("label")} />
        </Field>
      </div>
      <div className="hidden grid-cols-[110px_200px_1fr_auto] gap-2 text-[12px] text-mute sm:grid">
        <span>When</span>
        <span>Title</span>
        <span>Text</span>
        <span className="w-8" />
      </div>
      {items.fields.map((f, i) => (
        <div key={f.id} className="grid gap-2 sm:grid-cols-[110px_200px_1fr_auto]">
          <input aria-label={`Card ${i + 1} when`} placeholder="Year 1" className={inputClass} aria-invalid={!!e.items?.[i]?.year} {...register(`items.${i}.year`)} />
          <input aria-label={`Card ${i + 1} title`} className={inputClass} aria-invalid={!!e.items?.[i]?.title} {...register(`items.${i}.title`)} />
          <textarea aria-label={`Card ${i + 1} text`} rows={2} className={inputClass} aria-invalid={!!e.items?.[i]?.body} {...register(`items.${i}.body`)} />
          <RemoveBtn onClick={() => items.remove(i)} disabled={items.fields.length === 1} label={`Remove card ${i + 1}`} />
        </div>
      ))}
      {items.fields.length < 10 && <AddBtn onClick={() => items.append({ year: "", title: "", body: "" })}>Add card</AddBtn>}
    </Section>
  );
}
