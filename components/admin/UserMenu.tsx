"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { authClient } from "@/lib/auth-client";
import { Icon } from "./icons";

export function UserMenu({ name, email, role }: { name: string; email: string; role: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const signOut = () =>
    start(async () => {
      await authClient.signOut();
      router.replace("/login");
      router.refresh();
    });
  return (
    <div className="flex items-center gap-3 rounded-md px-2.5 py-2">
      <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-ink-3 text-[13px] font-semibold uppercase">
        {name.slice(0, 1)}
      </span>
      <Link href="/admin/profile" className="min-w-0 flex-1 rounded-sm hover:text-bone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal" title={`${email}: edit your profile`}>
        <span className="block truncate text-sm">{name}</span>
        <span className="block truncate text-[12px] capitalize text-mute">{role} · Profile</span>
      </Link>
      <button
        type="button"
        onClick={signOut}
        disabled={pending}
        className="grid size-8 place-items-center rounded-md text-mute hover:bg-ink-3 hover:text-bone disabled:opacity-50"
      >
        <Icon name="logout" />
        <span className="sr-only">Sign out</span>
      </button>
    </div>
  );
}
