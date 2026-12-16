import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/dal";
import { getOverview } from "@/lib/admin/queries";
import { timeAgo } from "@/lib/admin/format";
import { PageHeader, PageSkeleton, Panel, PanelHeader, EmptyState } from "@/components/admin/ui";
import { RankedBars, WeeklyBars } from "@/components/admin/charts";
import { LeadStatusBadge } from "@/components/admin/LeadStatusBadge";

export const metadata: Metadata = { title: "Overview" };

export default function OverviewPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Overview />
    </Suspense>
  );
}

async function Overview() {
  const user = await requireUser();
  const { totals, weeks, byService, byBudget, latest } = await getOverview();
  const tiles = [
    { label: "New leads this week", value: totals.newThisWeek, href: "/admin/leads" },
    { label: "Open pipeline", value: totals.open, href: "/admin/leads?status=qualified" },
    { label: "Won this month", value: totals.wonThisMonth, href: "/admin/leads?status=won" },
    { label: "Published projects", value: totals.published, href: "/admin/work" },
  ];

  return (
    <>
      <PageHeader title={`Hello, ${user.name.split(" ")[0]}`} description="Here's how the studio's pipeline looks." />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href} className="rounded-lg border border-line bg-ink-2 px-5 py-4 transition-colors hover:border-mute/50">
            <p className="text-[13px] text-mute">{t.label}</p>
            <p className="mt-2 font-display text-[34px] font-medium leading-none tabular-nums">{t.value}</p>
          </Link>
        ))}
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <PanelHeader title="Leads per week" description="Last 12 weeks" />
          <div className="px-5 py-5">
            <WeeklyBars weeks={weeks} />
          </div>
        </Panel>
        <Panel>
          <PanelHeader title="Latest leads" actions={<Link href="/admin/leads" className="text-[13px] text-mute hover:text-bone">View all</Link>} />
          {latest.length ? (
            <ul className="divide-y divide-line">
              {latest.map((l) => (
                <li key={l.id}>
                  <Link href={`/admin/leads/${l.id}`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-ink-3/50">
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{l.name}</span>
                      <span className="block truncate text-[13px] text-mute">
                        {l.company || l.email} · {timeAgo(l.createdAt)}
                      </span>
                    </span>
                    <LeadStatusBadge status={l.status} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="No leads yet">Briefs from the contact form will show up here.</EmptyState>
          )}
        </Panel>
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <Panel>
          <PanelHeader title="Leads by service" description="A brief can ask for several" />
          <div className="px-5 py-5">
            <RankedBars rows={byService} />
          </div>
        </Panel>
        <Panel>
          <PanelHeader title="Leads by budget" />
          <div className="px-5 py-5">
            <RankedBars rows={byBudget} />
          </div>
        </Panel>
      </div>
    </>
  );
}
