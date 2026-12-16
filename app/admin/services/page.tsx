import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/dal";
import { listServices } from "@/lib/admin/queries";
import { EmptyState, PageHeader, Panel, Skeleton, buttonClass } from "@/components/admin/ui";
import { Icon } from "@/components/admin/icons";
import { ServiceRowActions } from "@/components/admin/services/ServiceRowActions";

export const metadata: Metadata = { title: "Services" };

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        title="Services"
        description="Shown on the home page stack and the Services page, in this order."
        actions={
          <Link href="/admin/services/new" className={buttonClass("primary")}>
            <Icon name="plus" width={16} height={16} /> New service
          </Link>
        }
      />
      <Suspense fallback={<Skeleton className="h-72 w-full" />}>
        <Services />
      </Suspense>
    </>
  );
}

async function Services() {
  await requireUser();
  const rows = await listServices();
  if (!rows.length) return <EmptyState title="No services yet" />;
  return (
    <Panel>
      <ul className="divide-y divide-line">
        {rows.map((s, i) => (
          <li key={s.id} className="flex items-center gap-4 px-5 py-4">
            <div className="min-w-0 flex-1">
              <Link href={`/admin/services/${s.id}`} className="font-medium hover:underline hover:underline-offset-4">
                {s.title}
              </Link>
              <p className="truncate text-[13px] text-mute">{s.short}</p>
            </div>
            <span className="hidden text-[13px] text-mute sm:block">{s.deliverables.length} deliverables</span>
            <ServiceRowActions id={s.id} title={s.title} first={i === 0} last={i === rows.length - 1} />
          </li>
        ))}
      </ul>
    </Panel>
  );
}
