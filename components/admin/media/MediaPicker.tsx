"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { MediaItem } from "@/app/admin/media/actions";
import { Icon } from "@/components/admin/icons";
import { Button, cx } from "@/components/admin/ui";
import { Dropzone } from "./Dropzone";

export type PickerMedia = Pick<MediaItem, "id" | "url" | "alt" | "width" | "height">;

/**
 * Modal image chooser. `multiple` returns several ids (gallery), otherwise one (cover).
 * New uploads appear at the top and are pre-selected.
 */
export function MediaPicker({
  open,
  onClose,
  media,
  onMediaAdded,
  selected,
  onSelect,
  multiple,
  title,
}: {
  open: boolean;
  onClose: () => void;
  media: PickerMedia[];
  onMediaAdded: (m: PickerMedia) => void;
  selected: string[];
  onSelect: (ids: string[]) => void;
  multiple?: boolean;
  title: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [picked, setPicked] = useState<string[]>(selected);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      setPicked(selected);
      d.showModal();
    } else if (!open && d.open) d.close();
  }, [open, selected]);

  const toggle = (id: string) =>
    setPicked((p) => (multiple ? (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]) : [id]));

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      className="m-auto w-[min(920px,calc(100vw-2rem))] rounded-xl border border-line bg-ink p-0 text-bone backdrop:bg-black/70"
    >
      <div className="flex max-h-[85svh] flex-col">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-semibold">{title}</h2>
          <button type="button" onClick={onClose} className="grid size-8 place-items-center rounded-md text-mute hover:bg-ink-3 hover:text-bone">
            <Icon name="close" />
            <span className="sr-only">Close</span>
          </button>
        </div>
        <div className="grid gap-4 overflow-y-auto p-5">
          <Dropzone
            compact
            multiple={multiple}
            onUploaded={(m) => {
              onMediaAdded(m);
              toggle(m.id);
            }}
          />
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {media.map((m) => {
              const on = picked.includes(m.id);
              return (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => toggle(m.id)}
                    aria-pressed={on}
                    className={cx(
                      "relative block aspect-[4/3] w-full overflow-hidden rounded-lg bg-ink-3 ring-2 transition-shadow",
                      on ? "ring-signal" : "ring-transparent hover:ring-line",
                    )}
                  >
                    <Image src={m.url} alt={m.alt} fill sizes="200px" className="object-cover" />
                    {on && (
                      <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-signal text-ink">
                        {multiple ? <span className="text-[12px] font-semibold">{picked.indexOf(m.id) + 1}</span> : <Icon name="check" width={14} height={14} />}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-4">
          <span className="text-[13px] text-mute">{multiple ? `${picked.length} selected` : ""}</span>
          <span className="flex gap-2">
            <Button onClick={onClose}>Cancel</Button>
            <Button
              variant="primary"
              disabled={!multiple && !picked.length}
              onClick={() => {
                onSelect(picked);
                onClose();
              }}
            >
              Use {multiple ? "these images" : "this image"}
            </Button>
          </span>
        </div>
      </div>
    </dialog>
  );
}
