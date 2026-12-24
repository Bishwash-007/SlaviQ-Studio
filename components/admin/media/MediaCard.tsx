"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { deleteMedia, updateMediaAlt } from "@/app/admin/media/actions";
import { Icon } from "@/components/admin/icons";
import { Badge, cx, inputClass } from "@/components/admin/ui";

type Item = { id: string; url: string; alt: string; width: number; height: number; size: number; usedBy: string[] };

const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`);

export function MediaCard({ item }: { item: Item }) {
  const [alt, setAlt] = useState(item.alt);
  const [status, setStatus] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const saveAlt = () => {
    if (alt.trim() === item.alt) return;
    start(async () => {
      const res = await updateMediaAlt({ id: item.id, alt });
      setStatus(res.ok ? "Saved" : res.error);
    });
  };

  return (
    <li className={cx("overflow-hidden rounded-lg border border-line bg-ink-2", pending && "opacity-70")}>
      <div className="relative aspect-[4/3] bg-ink-3">
        <Image src={item.url} alt={alt} fill sizes="(min-width: 1024px) 280px, 50vw" className="object-cover" />
        {item.usedBy.length > 0 && (
          <span className="absolute left-2 top-2">
            <Badge tone="neutral">Used by {item.usedBy.join(", ")}</Badge>
          </span>
        )}
      </div>
      <div className="grid gap-2 p-3">
        <label className="sr-only" htmlFor={`alt-${item.id}`}>
          Alt text
        </label>
        <input
          id={`alt-${item.id}`}
          value={alt}
          onChange={(e) => {
            setAlt(e.target.value);
            setStatus(null);
          }}
          onBlur={saveAlt}
          onKeyDown={(e) => e.key === "Enter" && (e.currentTarget.blur(), e.preventDefault())}
          placeholder="Describe the image (alt text)"
          maxLength={200}
          className={cx(inputClass, "h-8 py-1 text-[13px]")}
        />
        <div className="flex items-center justify-between gap-2 text-[12px] text-mute">
          <span>
            {item.width}×{item.height} · {kb(item.size)}
            {status && <span className={status === "Saved" ? " text-emerald-300" : " text-red-300"}> · {status}</span>}
          </span>
          <span className="flex gap-1">
            <button
              type="button"
              title="Copy URL"
              onClick={() => {
                navigator.clipboard.writeText(new URL(item.url, location.origin).toString());
                setStatus("Copied");
              }}
              className="grid size-7 place-items-center rounded-md hover:bg-ink-3 hover:text-bone"
            >
              <Icon name="copy" width={15} height={15} />
              <span className="sr-only">Copy URL</span>
            </button>
            <button
              type="button"
              title={item.usedBy.length ? "In use, swap it out first" : "Delete"}
              disabled={pending || item.usedBy.length > 0}
              onClick={() => {
                if (!confirm("Delete this image? This can't be undone.")) return;
                start(async () => {
                  const res = await deleteMedia(item.id);
                  if (!res.ok) setStatus(res.error);
                });
              }}
              className="grid size-7 place-items-center rounded-md hover:bg-ink-3 hover:text-red-300 disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-mute"
            >
              <Icon name="trash" width={15} height={15} />
              <span className="sr-only">Delete</span>
            </button>
          </span>
        </div>
      </div>
    </li>
  );
}
