import { getObject } from "@/lib/storage";

/**
 * Streams uploaded images from the private Neon bucket. Keys are
 * content-addressed (a fresh uuid per upload), so responses are immutable.
 */
export async function GET(_req: Request, ctx: RouteContext<"/media/[...key]">) {
  const { key: parts } = await ctx.params;
  const key = parts.join("/");
  if (!/^(uploads|seed)\/[\w-]+\.(jpg|png|webp|avif)$/.test(key)) {
    return new Response("Not found", { status: 404 });
  }
  try {
    const obj = await getObject(key);
    if (!obj.Body) return new Response("Not found", { status: 404 });
    return new Response(obj.Body.transformToWebStream(), {
      headers: {
        "Content-Type": obj.ContentType ?? "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
        // Lets Vercel's CDN keep the image, so the bucket is hit once per file.
        "CDN-Cache-Control": "public, max-age=31536000, immutable",
        ...(obj.ContentLength ? { "Content-Length": String(obj.ContentLength) } : {}),
        ...(obj.ETag ? { ETag: obj.ETag } : {}),
      },
    });
  } catch (err) {
    const name = (err as { name?: string }).name;
    if (name === "NoSuchKey" || name === "NotFound") return new Response("Not found", { status: 404 });
    throw err;
  }
}
