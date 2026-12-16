import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/dal";
import { listMedia } from "@/lib/admin/queries";
import { EmptyState, PageHeader, Skeleton } from "@/components/admin/ui";
import { Dropzone } from "@/components/admin/media/Dropzone";
import { MediaCard } from "@/components/admin/media/MediaCard";

export const metadata: Metadata = { title: "Media" };

export default function MediaPage() {
  return (
    <>
      <PageHeader title="Media" description="Images used across case studies. Good alt text helps search and screen readers." />
      <div className="mb-6">
        <Dropzone />
      </div>
      <Suspense fallback={<Skeleton className="h-72 w-full" />}>
        <MediaGrid />
      </Suspense>
    </>
  );
}

async function MediaGrid() {
  await requireUser();
  const items = await listMedia();
  if (!items.length) return <EmptyState title="No images yet">Upload your first image above.</EmptyState>;
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
      {items.map((m) => (
        <MediaCard key={m.id} item={m} />
      ))}
    </ul>
  );
}
