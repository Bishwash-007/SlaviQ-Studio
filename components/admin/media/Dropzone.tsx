"use client";

import { useRef, useState } from "react";
import type { MediaItem } from "@/app/admin/media/actions";
import { Icon } from "@/components/admin/icons";
import { cx } from "@/components/admin/ui";
import { MAX_UPLOAD_MB } from "@/lib/validation/admin/media";
import { useUpload } from "./useUpload";

export function Dropzone({ onUploaded, multiple = true, compact }: { onUploaded?: (m: MediaItem) => void; multiple?: boolean; compact?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const { uploads, upload, busy } = useUpload(onUploaded);

  return (
    <div className="grid gap-2">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          if (e.dataTransfer.files.length) upload(e.dataTransfer.files);
        }}
        className={cx(
          "grid place-items-center rounded-lg border border-dashed px-6 text-center transition-colors",
          compact ? "py-6" : "py-10",
          over ? "border-signal bg-signal/5" : "border-line hover:border-mute/60",
        )}
      >
        <Icon name="upload" className="mb-2 text-mute" />
        <p className="text-sm">
          Drop images here or{" "}
          <button type="button" onClick={() => input.current?.click()} className="font-medium text-bone underline underline-offset-4 hover:text-signal">
            browse
          </button>
        </p>
        <p className="mt-1 text-[12px] text-mute">JPG, PNG, WebP or AVIF, up to {MAX_UPLOAD_MB} MB{busy ? " · uploading…" : ""}</p>
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple={multiple}
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => {
            if (e.target.files?.length) upload(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      {uploads.length > 0 && (
        <ul className="grid gap-1.5" aria-live="polite">
          {uploads.map((u, i) => (
            <li key={i} className="grid gap-1 text-[13px]">
              <div className="flex justify-between gap-3">
                <span className="truncate">{u.name}</span>
                <span className={u.error ? "text-red-300" : "text-mute"}>{u.error ?? `${Math.round(u.progress * 100)}%`}</span>
              </div>
              {!u.error && (
                <div className="h-1 overflow-hidden rounded-full bg-ink-3">
                  <div className="h-full bg-signal transition-[width]" style={{ width: `${u.progress * 100}%` }} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
