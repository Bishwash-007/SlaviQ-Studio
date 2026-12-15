"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { gsap, useGSAP } from "@/lib/gsap";
import {
  BUDGET_OPTIONS,
  SERVICE_OPTIONS,
  contactSchema,
  type ContactInput,
} from "@/lib/validation/contact";
import { sendBrief } from "@/app/contact/actions";
import { site } from "@/content/site";

const inputClass =
  "w-full border-b border-line bg-transparent py-4 text-lead outline-none transition-colors duration-300 placeholder:text-bone/30 focus:border-signal aria-[invalid=true]:border-red-400";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="field-error mt-2 text-sm text-red-300">
      {message}
    </p>
  );
}

function Chip({ type, label, ...input }: { type: "checkbox" | "radio"; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="relative cursor-pointer">
      <input type={type} className="peer sr-only" {...input} />
      <span className="block rounded-full border border-line px-5 py-2.5 text-bone/80 transition-colors duration-300 hover:border-bone peer-checked:border-signal peer-checked:bg-signal peer-checked:text-ink peer-focus-visible:ring-2 peer-focus-visible:ring-signal peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-ink">
        {label}
      </span>
    </label>
  );
}

export function ContactForm() {
  const root = useRef<HTMLDivElement>(null);
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", company: "", services: [], message: "", website: "", startedAt: 0 },
  });

  useEffect(() => {
    setValue("startedAt", Date.now());
  }, [setValue]);

  const { contextSafe } = useGSAP({ scope: root });

  const showSuccess = contextSafe(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setSent(true);
      return;
    }
    gsap.to(".cf-form", {
      autoAlpha: 0,
      y: -30,
      duration: 0.5,
      ease: "slaviq.inOut",
      onComplete: () => {
        setSent(true);
        requestAnimationFrame(() => {
          gsap.from(".cf-success > *", { yPercent: 60, autoAlpha: 0, stagger: 0.08, duration: 1 });
          gsap.fromTo(".cf-success path", { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.2, delay: 0.3, ease: "power3.inOut" });
        });
      },
    });
  });

  const onSubmit = handleSubmit((values) => {
    setServerError(null);
    startTransition(async () => {
      const result = await sendBrief(values);
      if (result.ok) {
        showSuccess();
        return;
      }
      setServerError(result.error);
      for (const [field, messages] of Object.entries(result.fieldErrors ?? {})) {
        if (messages?.[0]) setError(field as keyof ContactInput, { message: messages[0] });
      }
    });
  });

  const describedBy = (name: keyof ContactInput) => (errors[name] ? `${name}-error` : undefined);

  return (
    <div ref={root}>
      {sent ? (
        <div className="cf-success py-10" role="status">
          <svg viewBox="0 0 220 62" fill="none" aria-hidden="true" className="mb-8 w-56 text-signal">
            <path d="M6 10 C 46 6, 78 54, 128 52 S 190 30, 214 12" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
          </svg>
          <h2 className="display text-huge">Brief received.</h2>
          <p className="mt-6 max-w-lg text-lead text-bone/80">
            Thanks for reaching out. A senior member of the team will reply within two working days.
          </p>
        </div>
      ) : (
        <form className="cf-form space-y-12" noValidate onSubmit={onSubmit}>
          <div className="grid gap-12 md:grid-cols-2">
            <div>
              <label htmlFor="name" className="eyebrow text-mute">
                Your name
              </label>
              <input
                id="name"
                autoComplete="name"
                placeholder="Jane Doe"
                className={inputClass}
                aria-invalid={!!errors.name}
                aria-describedby={describedBy("name")}
                {...register("name")}
              />
              <FieldError id="name-error" message={errors.name?.message} />
            </div>
            <div>
              <label htmlFor="email" className="eyebrow text-mute">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="jane@company.com"
                className={inputClass}
                aria-invalid={!!errors.email}
                aria-describedby={describedBy("email")}
                {...register("email")}
              />
              <FieldError id="email-error" message={errors.email?.message} />
            </div>
          </div>

          <div>
            <label htmlFor="company" className="eyebrow text-mute">
              Company <span className="text-bone/30">(optional)</span>
            </label>
            <input
              id="company"
              autoComplete="organization"
              placeholder="Where you work"
              className={inputClass}
              {...register("company")}
            />
          </div>

          <fieldset aria-describedby={describedBy("services")}>
            <legend className="eyebrow mb-4 text-mute">What do you need?</legend>
            <div className="flex flex-wrap gap-2">
              {SERVICE_OPTIONS.map((s) => (
                <Chip key={s} type="checkbox" label={s} value={s} {...register("services")} />
              ))}
            </div>
            <FieldError id="services-error" message={errors.services?.message} />
          </fieldset>

          <fieldset aria-describedby={describedBy("budget")}>
            <legend className="eyebrow mb-4 text-mute">Rough budget</legend>
            <div className="flex flex-wrap gap-2">
              {BUDGET_OPTIONS.map((b) => (
                <Chip key={b} type="radio" label={b} value={b} {...register("budget")} />
              ))}
            </div>
            <FieldError id="budget-error" message={errors.budget?.message} />
          </fieldset>

          <div>
            <label htmlFor="message" className="eyebrow text-mute">
              Tell us about the project
            </label>
            <textarea
              id="message"
              rows={5}
              placeholder="Where you are now, where you want to be, and anything we should know."
              className={`${inputClass} resize-none`}
              aria-invalid={!!errors.message}
              aria-describedby={describedBy("message")}
              {...register("message")}
            />
            <FieldError id="message-error" message={errors.message?.message} />
          </div>

          {/* Honeypot: hidden from people and assistive tech. */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label htmlFor="website">Website</label>
            <input id="website" tabIndex={-1} autoComplete="off" {...register("website")} />
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <button
              type="submit"
              disabled={isPending}
              data-cursor="Send"
              className="group inline-flex items-center gap-3 rounded-full bg-signal px-8 py-4 text-lg font-medium text-ink transition-opacity disabled:opacity-60"
            >
              {isPending ? "Sending…" : "Send brief"}
              <span aria-hidden="true" className="transition-transform duration-500 ease-out-expo group-hover:translate-x-1">
                →
              </span>
            </button>
            {serverError && (
              <p role="alert" className="field-error text-red-300">
                {serverError}{" "}
                <a href={`mailto:${site.email}`} className="underline underline-offset-4">
                  {site.email}
                </a>
              </p>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
