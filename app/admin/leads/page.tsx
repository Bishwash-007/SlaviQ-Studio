import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/dal";
import { LEADS_PAGE_SIZE, listLeads } from "@/lib/admin/queries";
import { timeAgo } from "@/lib/admin/format";
import { LEAD_STATUSES, type LeadStatus } from "@/lib/validation/admin/lead";
import { EmptyState, PageHeader, Panel, Skeleton, buttonClass } from "@/components/admin/ui";
import { LeadStatusBadge } from "@/components/admin/LeadStatusBadge";
import { LeadFilters } from "@/components/admin/leads/LeadFilters";

export const metadata: Metadata = { title: "Leads" };

export default function LeadsPage({ searchParams }: PageProps<"/admin/leads">) {
  return (
    <>
      <PageHeader title="Leads" description="Every brief sent through the contact form." />
      <Suspense fallback={<Skeleton className="mb-4 h-9 w-full max-w-3xl" />}>
        <div className="mb-4">
          <LeadFilters />
        </div>
      </Suspense>
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <LeadsTable searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

async function LeadsTable({ searchParams }: Pick<PageProps<"/admin/leads">, "searchParams">) {
  await requireUser();
  const sp = await searchParams;
  const status = one(sp.status);
  const page = Math.max(1, Number(one(sp.page)) || 1);
  const filters = {
    status: LEAD_STATUSES.includes(status as LeadStatus) ? (status as LeadStatus) : undefined,
    service: one(sp.service),
    budget: one(sp.budget),
    q: one(sp.q)?.slice(0, 100),
    page,
  };
  const { rows, total } = await listLeads(filters);
  const pages = Math.max(1, Math.ceil(total / LEADS_PAGE_SIZE));
  const filtered = Boolean(filters.status || filters.service || filters.budget || filters.q);

  const pageHref = (p: number) => {
    const next = new URLSearchParams(Object.entries(sp).flatMap(([k, v]) => (typeof v === "string" ? [[k, v]] : [])));
    next.set("page", String(p));
    return `/admin/leads?${next}`;
  };

  return (
    <Panel className="overflow-hidden">
      {rows.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left">
            <thead className="border-b border-line text-[12px] text-mute">
              <tr>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-3 py-3 font-medium">Services</th>
                <th className="px-3 py-3 font-medium">Budget</th>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="px-5 py-3 text-right font-medium">Received</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((l) => (
                <tr key={l.id} className="relative hover:bg-ink-3/50">
                  <td className="px-5 py-3">
                    <Link href={`/admin/leads/${l.id}`} className="font-medium after:absolute after:inset-0 focus-visible:underline focus-visible:outline-none">
                      {l.name}
                    </Link>
                    <div className="text-[13px] text-mute">{l.company || l.email}</div>
                  </td>
                  <td className="px-3 py-3 text-[13px] text-bone/80">{l.services.join(", ")}</td>
                  <td className="px-3 py-3 text-[13px] text-bone/80">{l.budget}</td>
                  <td className="px-3 py-3">
                    <LeadStatusBadge status={l.status} />
                  </td>
                  <td className="px-5 py-3 text-right text-[13px] text-mute">{timeAgo(l.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title={filtered ? "No leads match these filters" : "No leads yet"}>
          {filtered ? "Try clearing a filter or searching for something else." : "Briefs from the contact form will land here."}
        </EmptyState>
      )}
      {pages > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-between border-t border-line px-5 py-3 text-[13px] text-mute">
          <span>
            Page {page} of {pages} · {total} leads
          </span>
          <span className="flex gap-2">
            {page > 1 && (
              <Link href={pageHref(page - 1)} className={buttonClass("secondary", "sm")}>
                Previous
              </Link>
            )}
            {page < pages && (
              <Link href={pageHref(page + 1)} className={buttonClass("secondary", "sm")}>
                Next
              </Link>
            )}
          </span>
        </nav>
      )}
    </Panel>
  );
}
