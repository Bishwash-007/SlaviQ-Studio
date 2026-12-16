"use client";

import Image from "next/image";
import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { reorderProjects, setProjectPublished } from "@/app/admin/work/actions";
import { Icon } from "@/components/admin/icons";
import { Badge, cx } from "@/components/admin/ui";

type Row = { id: string; slug: string; client: string; title: string; year: string; services: string[]; published: boolean; coverUrl: string | null };

/** Drag rows (or use the arrow buttons) to set the order shown on /work. */
export function ProjectList({ rows }: { rows: Row[] }) {
  const [order, setOrder] = useOptimistic(rows);
  const [dragId, setDragId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const commit = (next: Row[]) =>
    start(async () => {
      setOrder(next);
      const res = await reorderProjects(next.map((r) => r.id));
      setError(res.ok ? null : res.error);
    });

  const move = (from: number, to: number) => {
    if (to < 0 || to >= order.length || from === to) return;
    const next = [...order];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    commit(next);
  };

  return (
    <>
      {error && <p role="alert" className="mb-3 text-sm text-red-300">{error}</p>}
      <ul className={cx("divide-y divide-line", pending && "opacity-80")}>
        {order.map((p, i) => (
          <li
            key={p.id}
            draggable
            onDragStart={(e) => {
              setDragId(p.id);
              e.dataTransfer.effectAllowed = "move";
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const from = order.findIndex((r) => r.id === dragId);
              setDragId(null);
              if (from !== -1) move(from, i);
            }}
            onDragEnd={() => setDragId(null)}
            className={cx("group flex items-center gap-4 px-4 py-3", dragId === p.id && "opacity-40")}
          >
            <span className="hidden cursor-grab text-mute active:cursor-grabbing sm:block" aria-hidden="true">
              <Icon name="drag" />
            </span>
            <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded bg-ink-3">
              {p.coverUrl && <Image src={p.coverUrl} alt="" fill sizes="64px" className="object-cover" />}
            </div>
            <div className="min-w-0 flex-1">
              <Link href={`/admin/work/${p.id}`} className="block truncate font-medium hover:underline hover:underline-offset-4">
                {p.client}
              </Link>
              <p className="truncate text-[13px] text-mute">
                {p.title} · {p.year}
              </p>
            </div>
            <span className="hidden text-[13px] text-mute md:block">{p.services.join(", ")}</span>
            <PublishToggle id={p.id} published={p.published} />
            <span className="flex flex-col">
              <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} className="rounded px-1 text-mute hover:text-bone disabled:opacity-30" aria-label={`Move ${p.client} up`}>
                ▲
              </button>
              <button type="button" onClick={() => move(i, i + 1)} disabled={i === order.length - 1} className="rounded px-1 text-mute hover:text-bone disabled:opacity-30" aria-label={`Move ${p.client} down`}>
                ▼
              </button>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

function PublishToggle({ id, published }: { id: string; published: boolean }) {
  const [value, setValue] = useOptimistic(published);
  const [, start] = useTransition();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={value}
      onClick={() =>
        start(async () => {
          setValue(!value);
          await setProjectPublished(id, !value);
        })
      }
      className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
    >
      {value ? <Badge tone="good">Published</Badge> : <Badge tone="muted">Draft</Badge>}
    </button>
  );
}
