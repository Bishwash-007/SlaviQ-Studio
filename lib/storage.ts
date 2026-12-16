import "server-only";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

/**
 * Neon Object Storage (S3-compatible). Neon requires path-style addressing, and
 * presigned PUTs break if the SDK embeds a checksum, hence WHEN_REQUIRED.
 * Credentials come from the AWS_* names `neon` writes into .env.
 *
 * The bucket is private (Neon can't change a bucket's access level after
 * creation), so images are served through the app at /media/<key> by
 * app/media/[...key]/route.ts with immutable cache headers.
 */
const endpoint = process.env.AWS_ENDPOINT_URL_S3!;
export const bucket = process.env.STORAGE_BUCKET ?? "slaviq-studio";

export const s3 = new S3Client({
  region: process.env.AWS_REGION,
  endpoint,
  forcePathStyle: true,
  requestChecksumCalculation: "WHEN_REQUIRED",
  responseChecksumValidation: "WHEN_REQUIRED",
});

/** Site URL for an uploaded object (served by the /media route). */
export function mediaUrl(key: string) {
  return `/media/${key}`;
}

export function getObject(key: string) {
  return s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
}

export const IMAGE_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
} as const;
export type ImageType = keyof typeof IMAGE_TYPES;
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export function presignUpload(key: string, contentType: ImageType) {
  return getSignedUrl(
    s3,
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    }),
    { expiresIn: 300 },
  );
}

export function putObject(key: string, body: Uint8Array, contentType: string) {
  return s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );
}

export function deleteObject(key: string) {
  return s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
}

export function headObject(key: string) {
  return s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
}
