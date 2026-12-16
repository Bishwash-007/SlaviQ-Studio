import type { ReactNode } from "react";
import { Wordmark } from "@/components/ui/QTail";

/** Centered card used by /login and /reset-password. */
export function AuthShell({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <main className="grid min-h-svh place-items-center px-4 py-16">
      <div className="w-full max-w-[400px]">
        <Wordmark className="mb-10 h-5 w-auto" />
        <h1 className="font-display text-[32px] font-medium leading-tight tracking-[-0.02em]">{title}</h1>
        {description && <p className="mt-2 text-sm text-mute">{description}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </main>
  );
}
