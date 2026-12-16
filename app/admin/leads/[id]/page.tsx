import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { requireUser } from "@/lib/dal";
import { getLead } from "@/lib/admin/queries";
import { formatDateTime, timeAgo } from "@/lib/admin/format";
import { PageHeader, PageSkeleton, Panel, PanelHeader, buttonClass } from "@/components/admin/ui";
import { Icon } from "@/components/admin/icons";
import { LeadStatusBadge } from "@/components/admin/LeadStatusBadge";
import { DeleteLead, NoteForm, StatusSelect } from "@/components/admin/leads/LeadControls";

export const metadata: Metadata = { title: "Lead" };

export default function LeadPage({ params }: PageProps<"/admin/leads/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Lead params={params} />
    </Suspense>
  );
}

async function Lead({ params }: Pick<PageProps<"/admin/leads/[id]">, "params">) {
  const user = await requireUser();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const lead = await getLead(id);
  if (!lead) notFound();

  const subject = encodeURIComponent(`Re: your project brief${lead.company ? ` for ${lead.company}` : ""}`);
  const details = [
    ["Email", <a key="e" href={`mailto:${lead.email}`} className="underline-offset-4 hover:underline">{lead.email}</a>],
    ["Company", lead.company || "—"],
    ["Services", lead.services.join(", ")],
    ["Budget", lead.budget],
    ["Received", formatDateTime(lead.createdAt)],
  ] as const;

  return (
    <>
      <PageHeader
        back={
          <Link href="/admin/leads" className="mb-3 inline-flex items-center gap-1.5 text-[13px] text-mute hover:text-bone">
            <Icon name="arrowLeft" width={14} height={14} /> Leads
          </Link>
        }
        title={lead.name}
        description={
          <span className="inline-flex items-center gap-2">
            <LeadStatusBadge status={lead.status} /> {lead.company || lead.email}
          </span>
        }
        actions={
          <>
            {user.role === "admin" && <DeleteLead id={lead.id} name={lead.name} />}
            <a href={`mailto:${lead.email}?subject=${subject}`} className={buttonClass("primary", "sm")}>
              Reply by email
            </a>
          </>
        }
      />

      <div className="grid gap-3 lg:grid-cols-[1fr_320px]">
        <div className="grid content-start gap-3">
          <Panel>
            <PanelHeader title="Brief" />
            <p className="whitespace-pre-wrap px-5 py-5 text-[15px] leading-relaxed text-bone/90">{lead.message}</p>
          </Panel>
          <Panel>
            <PanelHeader title="Notes" description="Only visible to the team." />
            <div className="grid gap-5 px-5 py-5">
              {lead.notes.length > 0 && (
                <ol className="grid gap-4">
                  {lead.notes.map((n) => (
                    <li key={n.id} className="border-l-2 border-line pl-4">
                      <p className="whitespace-pre-wrap text-bone/90">{n.body}</p>
                      <p className="mt-1 text-[12px] text-mute">
                        {n.author ?? "Former teammate"} · <time dateTime={new Date(n.createdAt).toISOString()}>{timeAgo(n.createdAt)}</time>
                      </p>
                    </li>
                  ))}
                </ol>
              )}
              <NoteForm leadId={lead.id} />
            </div>
          </Panel>
        </div>
        <Panel className="content-start">
          <div className="border-b border-line px-5 py-5">
            <StatusSelect id={lead.id} status={lead.status} />
          </div>
          <dl className="grid gap-4 px-5 py-5">
            {details.map(([k, v]) => (
              <div key={k}>
                <dt className="text-[12px] text-mute">{k}</dt>
                <dd className="mt-0.5 break-words">{v}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      </div>
    </>
  );
}
