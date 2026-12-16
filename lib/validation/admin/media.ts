import { z } from "zod";

export const UPLOAD_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;
export const MAX_UPLOAD_MB = 10;

export const createUploadSchema = z.object({
  contentType: z.enum(UPLOAD_TYPES, { error: "Use a JPG, PNG, WebP or AVIF image." }),
  size: z
    .number()
    .int()
    .positive()
    .max(MAX_UPLOAD_MB * 1024 * 1024, { error: `Images must be under ${MAX_UPLOAD_MB} MB.` }),
});

export const confirmUploadSchema = z.object({
  key: z.string().regex(/^uploads\/[\w-]+\.(jpg|png|webp|avif)$/),
  contentType: z.enum(UPLOAD_TYPES),
  size: z
    .number()
    .int()
    .positive()
    .max(MAX_UPLOAD_MB * 1024 * 1024),
  width: z.number().int().positive().max(20000),
  height: z.number().int().positive().max(20000),
  alt: z.string().trim().max(200),
});

export const mediaAltSchema = z.object({ id: z.uuid(), alt: z.string().trim().max(200) });
