"use client";

import { useState } from "react";
import { confirmUpload, createUpload, type MediaItem } from "@/app/admin/media/actions";
import { MAX_UPLOAD_MB, UPLOAD_TYPES } from "@/lib/validation/admin/media";

export type UploadState = { name: string; progress: number; error?: string };

function put(url: string, file: File, onProgress: (p: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Upload failed (${xhr.status})`)));
    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.send(file);
  });
}

async function dimensions(file: File) {
  const bitmap = await createImageBitmap(file);
  const size = { width: bitmap.width, height: bitmap.height };
  bitmap.close();
  return size;
}

/** Browser → presigned PUT → confirm. Several files upload in parallel. */
export function useUpload(onUploaded?: (item: MediaItem) => void) {
  const [uploads, setUploads] = useState<UploadState[]>([]);

  const patch = (i: number, p: Partial<UploadState>) => setUploads((u) => u.map((x, j) => (j === i ? { ...x, ...p } : x)));

  async function uploadOne(file: File, i: number) {
    try {
      if (!(UPLOAD_TYPES as readonly string[]).includes(file.type)) throw new Error("Use a JPG, PNG, WebP or AVIF image.");
      if (file.size > MAX_UPLOAD_MB * 1024 * 1024) throw new Error(`Images must be under ${MAX_UPLOAD_MB} MB.`);
      const { width, height } = await dimensions(file);
      const start = await createUpload({ contentType: file.type, size: file.size });
      if (!start.ok) throw new Error(start.error);
      await put(start.data.url, file, (progress) => patch(i, { progress }));
      const alt = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
      const done = await confirmUpload({ key: start.data.key, contentType: file.type, size: file.size, width, height, alt });
      if (!done.ok) throw new Error(done.error);
      patch(i, { progress: 1 });
      onUploaded?.(done.data);
    } catch (err) {
      patch(i, { error: err instanceof Error ? err.message : "Upload failed" });
    }
  }

  async function upload(files: FileList | File[]) {
    const list = Array.from(files);
    const offset = uploads.length;
    setUploads((u) => [...u, ...list.map((f) => ({ name: f.name, progress: 0 }))]);
    await Promise.all(list.map((f, i) => uploadOne(f, offset + i)));
    // Clear finished rows after a moment; keep failures visible.
    setTimeout(() => setUploads((u) => u.filter((x) => x.error)), 1500);
  }

  return { uploads, upload, busy: uploads.some((u) => !u.error && u.progress < 1) };
}
