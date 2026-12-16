import type { ComponentProps, ReactNode } from "react";
import { twMerge } from "tailwind-merge";

/* Small, quiet building blocks for the admin. Server-safe (no hooks). */

/** Class joiner; later utilities win over earlier conflicting ones (e.g. py-0 over py-2). */
export const cx = (...c: (string | false | null | undefined)[]) => twMerge(c.filter(Boolean).join(" "));

const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal";

const buttonVariants = {
  primary: "bg-signal text-ink hover:bg-signal/90",
  secondary: "border border-line bg-ink-2 text-bone hover:border-mute/60 hover:bg-ink-3",
  ghost: "text-mute hover:bg-ink-3 hover:text-bone",
  danger: "border border-line text-red-300 hover:border-red-400/60 hover:bg-red-500/10",
} as const;

export type ButtonVariant = keyof typeof buttonVariants;

export function buttonClass(variant: ButtonVariant = "secondary", size: "sm" | "md" = "md") {
  return cx(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-md font-medium transition-colors disabled:pointer-events-none disabled:opacity-50",
    size === "sm" ? "h-8 px-3 text-[13px]" : "h-10 px-4 text-sm",
    buttonVariants[variant],
    focus,
  );
}

export function Button({
  variant = "secondary",
  size = "md",
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & { variant?: ButtonVariant; size?: "sm" | "md" }) {
  return <button type={type} className={cx(buttonClass(variant, size), className)} {...props} />;
}

/** Input styling without a width, for inline controls (filters, row selects). */
export const inputBase = cx(
  "block rounded-md border border-line bg-ink px-3 py-2 text-sm text-bone placeholder:text-mute/70",
  "transition-colors hover:border-mute/50 focus:border-bone/40 aria-[invalid=true]:border-red-400/70",
  "focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-signal/60",
);

export const inputClass = cx(inputBase, "w-full");

export function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("grid gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-[13px] font-medium text-bone/90">
        {label}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-[13px] text-red-300">
          {error}
        </p>
      ) : hint ? (
        <p className="text-[13px] text-mute">{hint}</p>
      ) : null}
    </div>
  );
}

export function Panel({ className, ...props }: ComponentProps<"section">) {
  return <section className={cx("rounded-lg border border-line bg-ink-2", className)} {...props} />;
}

export function PanelHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
      <div>
        <h2 className="text-sm font-semibold">{title}</h2>
        {description && <p className="mt-0.5 text-[13px] text-mute">{description}</p>}
      </div>
      {actions}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
  back,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  back?: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {back}
        <h1 className="font-display text-[28px] font-medium leading-tight tracking-[-0.02em]">{title}</h1>
        {description && <p className="mt-1 text-sm text-mute">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

const badgeTones = {
  signal: "bg-signal/15 text-[#ff6b6b] ring-signal/30",
  neutral: "bg-ink-3 text-bone/80 ring-line",
  good: "bg-emerald-500/10 text-emerald-300 ring-emerald-500/25",
  warn: "bg-amber-500/10 text-amber-300 ring-amber-500/25",
  muted: "bg-transparent text-mute ring-line",
} as const;

export function Badge({ tone = "neutral", children }: { tone?: keyof typeof badgeTones; children: ReactNode }) {
  return (
    <span className={cx("inline-flex items-center rounded-full px-2 py-0.5 text-[12px] font-medium ring-1 ring-inset", badgeTones[tone])}>
      {children}
    </span>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="grid place-items-center gap-2 px-6 py-16 text-center">
      <p className="font-medium">{title}</p>
      {children && <div className="max-w-sm text-sm text-mute">{children}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx("animate-pulse rounded-md bg-ink-3", className)} />;
}

/** Page-level loading state used as a Suspense fallback. */
export function PageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <Skeleton className="mb-3 h-8 w-48" />
      <Skeleton className="mb-8 h-4 w-72" />
      <Skeleton className="h-80 w-full" />
    </div>
  );
}
