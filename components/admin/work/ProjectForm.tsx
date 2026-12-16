"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useFieldArray, useForm, useWatch, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { deleteProject, saveProject } from "@/app/admin/work/actions";
import { PROJECT_SERVICES, projectSchema, slugify, type ProjectInput } from "@/lib/validation/admin/project";
import { Button, Field, Panel, PanelHeader, buttonClass, cx, inputClass } from "@/components/admin/ui";
import { Icon } from "@/components/admin/icons";
import { FormStatus } from "@/components/admin/FormStatus";
import { MediaPicker, type PickerMedia } from "@/components/admin/media/MediaPicker";

export function ProjectForm({
  id,
  initial,
  media: initialMedia,
  canDelete,
}: {
  id: string | null;
  initial: ProjectInput;
  media: PickerMedia[];
  canDelete: boolean;
}) {
  const router = useRouter();
  const [media, setMedia] = useState(initialMedia);
  const [picker, setPicker] = useState<"cover" | "gallery" | null>(null);
  const [status, setStatus] = useState<{ kind: "saved" | "error"; text: string } | null>(null);
  const [deleting, startDelete] = useTransition();
  const [slugTouched, setSlugTouched] = useState(Boolean(id));

  const form = useForm<ProjectInput>({ resolver: zodResolver(projectSchema), defaultValues: initial });
  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = form;
  const approach = useFieldArray({ control, name: "approach" });
  const results = useFieldArray({ control, name: "results" });
  const [coverId, galleryIds, slug] = useWatch({ control, name: ["coverMediaId", "galleryMediaIds", "slug"] });
  const byId = new Map(media.map((m) => [m.id, m]));

  const onSubmit = handleSubmit(async (values) => {
    setStatus(null);
    const res = await saveProject(id, values);
    if (!res.ok) {
      for (const [k, msgs] of Object.entries(res.fieldErrors ?? {})) {
        if (msgs?.[0]) setError(k as FieldPath<ProjectInput>, { message: msgs[0] });
      }
      setStatus({ kind: "error", text: res.error });
      return;
    }
    form.reset(values);
    if (!id) router.replace(`/admin/work/${res.data.id}?created=1`);
    else setStatus({ kind: "saved", text: "Saved. The site is updated." });
  });

  const err = (path: string) => {
    const parts = path.split(".");
    let cur: unknown = errors;
    for (const p of parts) cur = (cur as Record<string, unknown> | undefined)?.[p];
    return (cur as { message?: string } | undefined)?.message;
  };

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-3 lg:grid-cols-[1fr_320px]">
      <div className="grid content-start gap-3">
        <Panel>
          <PanelHeader title="Basics" />
          <div className="grid gap-5 p-5 sm:grid-cols-2">
            <Field label="Client" htmlFor="client" error={err("client")}>
              <input
                id="client"
                className={inputClass}
                aria-invalid={!!errors.client}
                {...register("client", {
                  onChange: (e) => !slugTouched && setValue("slug", slugify(e.target.value), { shouldDirty: true }),
                })}
              />
            </Field>
            <Field label="Year" htmlFor="year" error={err("year")}>
              <input id="year" inputMode="numeric" maxLength={4} className={inputClass} aria-invalid={!!errors.year} {...register("year")} />
            </Field>
            <Field label="Headline" htmlFor="title" error={err("title")} className="sm:col-span-2">
              <input id="title" className={inputClass} aria-invalid={!!errors.title} {...register("title")} />
            </Field>
            <Field label="URL" htmlFor="slug" error={err("slug")} hint={`slaviq.studio/work/${slug || "…"}`} className="sm:col-span-2">
              <input
                id="slug"
                className={inputClass}
                aria-invalid={!!errors.slug}
                {...register("slug", { onChange: () => setSlugTouched(true) })}
              />
            </Field>
            <Field label="Summary" htmlFor="summary" error={err("summary")} hint="One line shown on the work grid." className="sm:col-span-2">
              <textarea id="summary" rows={2} className={inputClass} aria-invalid={!!errors.summary} {...register("summary")} />
            </Field>
          </div>
        </Panel>

        <Panel>
          <PanelHeader title="Story" />
          <div className="grid gap-5 p-5">
            <Field label="The challenge" htmlFor="challenge" error={err("challenge")}>
              <textarea id="challenge" rows={5} className={inputClass} aria-invalid={!!errors.challenge} {...register("challenge")} />
            </Field>
            <fieldset className="grid gap-2">
              <legend className="mb-1.5 text-[13px] font-medium text-bone/90">What we did</legend>
              {approach.fields.map((f, i) => (
                <div key={f.id} className="flex gap-2">
                  <input aria-label={`Step ${i + 1}`} className={inputClass} aria-invalid={!!errors.approach?.[i]?.text} {...register(`approach.${i}.text`)} />
                  <Button variant="ghost" size="sm" className="h-auto" onClick={() => approach.remove(i)} disabled={approach.fields.length === 1} aria-label={`Remove step ${i + 1}`}>
                    <Icon name="trash" width={15} height={15} />
                  </Button>
                </div>
              ))}
              {(errors.approach?.root?.message || errors.approach?.message) && (
                <p className="text-[13px] text-red-300">{errors.approach?.root?.message || errors.approach?.message}</p>
              )}
              {approach.fields.length < 8 && (
                <Button size="sm" variant="ghost" className="justify-self-start" onClick={() => approach.append({ text: "" })}>
                  <Icon name="plus" width={14} height={14} /> Add step
                </Button>
              )}
            </fieldset>
            <fieldset className="grid gap-2">
              <legend className="mb-1.5 text-[13px] font-medium text-bone/90">Results</legend>
              {results.fields.map((f, i) => (
                <div key={f.id} className="grid grid-cols-[110px_1fr_auto] gap-2">
                  <input aria-label={`Result ${i + 1} figure`} placeholder="3.4×" className={inputClass} aria-invalid={!!errors.results?.[i]?.value} {...register(`results.${i}.value`)} />
                  <input aria-label={`Result ${i + 1} label`} placeholder="Revenue in year one" className={inputClass} aria-invalid={!!errors.results?.[i]?.label} {...register(`results.${i}.label`)} />
                  <Button variant="ghost" size="sm" className="h-auto" onClick={() => results.remove(i)} disabled={results.fields.length === 1} aria-label={`Remove result ${i + 1}`}>
                    <Icon name="trash" width={15} height={15} />
                  </Button>
                </div>
              ))}
              {results.fields.length < 4 && (
                <Button size="sm" variant="ghost" className="justify-self-start" onClick={() => results.append({ value: "", label: "" })}>
                  <Icon name="plus" width={14} height={14} /> Add result
                </Button>
              )}
            </fieldset>
          </div>
        </Panel>

        <Panel>
          <PanelHeader
            title="Gallery"
            description="Optional extra images shown on the case study, in this order."
            actions={
              <Button size="sm" onClick={() => setPicker("gallery")}>
                Choose images
              </Button>
            }
          />
          <div className="p-5">
            {galleryIds.length ? (
              <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {galleryIds.map((gid) => {
                  const m = byId.get(gid);
                  return (
                    <li key={gid} className="relative aspect-[4/3] overflow-hidden rounded-md bg-ink-3">
                      {m && <Image src={m.url} alt={m.alt} fill sizes="160px" className="object-cover" />}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-mute">No gallery images.</p>
            )}
          </div>
        </Panel>
      </div>

      <div className="grid content-start gap-3 lg:sticky lg:top-6">
        <Panel>
          <div className="grid gap-4 p-5">
            <label className="flex items-center justify-between gap-3">
              <span>
                <span className="block font-medium">Published</span>
                <span className="text-[13px] text-mute">Visible on the site</span>
              </span>
              <input type="checkbox" className="size-4 accent-signal" {...register("published")} />
            </label>
            <FormStatus status={status} />
            <Button type="submit" variant="primary" disabled={isSubmitting || (!isDirty && Boolean(id))}>
              {isSubmitting ? "Saving…" : id ? "Save changes" : "Create project"}
            </Button>
            {id && (
              <Link href={`/work/${initial.slug}`} target="_blank" className={buttonClass("ghost", "sm")}>
                <Icon name="external" width={14} height={14} /> View on site
              </Link>
            )}
          </div>
        </Panel>

        <Panel>
          <PanelHeader title="Cover image" />
          <div className="grid gap-3 p-5">
            <button
              type="button"
              onClick={() => setPicker("cover")}
              className={cx(
                "relative grid aspect-[4/3] place-items-center overflow-hidden rounded-md border bg-ink-3 text-[13px] text-mute",
                errors.coverMediaId ? "border-red-400/70" : "border-line hover:border-mute/60",
              )}
            >
              {coverId && byId.get(coverId) ? (
                <Image src={byId.get(coverId)!.url} alt={byId.get(coverId)!.alt} fill sizes="300px" className="object-cover" />
              ) : (
                "Choose a cover"
              )}
            </button>
            {errors.coverMediaId && <p className="text-[13px] text-red-300">{errors.coverMediaId.message}</p>}
          </div>
        </Panel>

        <Panel>
          <PanelHeader title="Services" />
          <div className="grid gap-2 p-5">
            {PROJECT_SERVICES.map((s) => (
              <label key={s} className="flex items-center gap-2.5">
                <input type="checkbox" value={s} className="size-4 accent-signal" {...register("services")} />
                {s}
              </label>
            ))}
            {errors.services && <p className="text-[13px] text-red-300">{errors.services.message}</p>}
          </div>
        </Panel>

        {id && canDelete && (
          <Button
            variant="danger"
            size="sm"
            disabled={deleting}
            onClick={() => {
              if (!confirm("Delete this project? This can't be undone.")) return;
              startDelete(async () => {
                await deleteProject(id);
              });
            }}
          >
            {deleting ? "Deleting…" : "Delete project"}
          </Button>
        )}
      </div>

      <MediaPicker
        open={picker !== null}
        onClose={() => setPicker(null)}
        title={picker === "gallery" ? "Gallery images" : "Cover image"}
        multiple={picker === "gallery"}
        media={media}
        onMediaAdded={(m) => setMedia((list) => [m, ...list])}
        selected={picker === "gallery" ? galleryIds : coverId ? [coverId] : []}
        onSelect={(ids) =>
          picker === "gallery"
            ? setValue("galleryMediaIds", ids, { shouldDirty: true })
            : setValue("coverMediaId", ids[0], { shouldDirty: true, shouldValidate: true })
        }
      />
    </form>
  );
}
