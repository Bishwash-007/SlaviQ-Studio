"use client";

import { useTransition } from "react";
import { moveService } from "@/app/admin/services/actions";

export function ServiceRowActions({ id, title, first, last }: { id: string; title: string; first: boolean; last: boolean }) {
  const [pending, start] = useTransition();
  const btn = "rounded px-1 text-mute hover:text-bone disabled:opacity-30";
  return (
    <span className="flex flex-col">
      <button type="button" className={btn} disabled={first || pending} onClick={() => start(async () => void (await moveService(id, "up")))} aria-label={`Move ${title} up`}>
        ▲
      </button>
      <button type="button" className={btn} disabled={last || pending} onClick={() => start(async () => void (await moveService(id, "down")))} aria-label={`Move ${title} down`}>
        ▼
      </button>
    </span>
  );
}
