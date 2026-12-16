import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/dal";
import { listTeam } from "@/lib/admin/queries";
import { timeAgo } from "@/lib/admin/format";
import { fromAddress, TEST_SENDER } from "@/lib/email";
import { Badge, PageHeader, PageSkeleton, Panel } from "@/components/admin/ui";
import { InviteForm } from "@/components/admin/team/InviteForm";
import { MemberActions } from "@/components/admin/team/MemberActions";

export const metadata: Metadata = { title: "Team" };

export default function TeamPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Team />
    </Suspense>
  );
}

async function Team() {
  const me = await requireAdmin();
  const members = await listTeam();
  return (
    <>
      <PageHeader title="Team" description="Admins can do everything. Editors manage leads and content but not the team." />
      <div className="grid gap-3">
        <InviteForm testSender={fromAddress() === TEST_SENDER} />
        <Panel>
          <ul className="divide-y divide-line">
            {members.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-medium">
                    {m.name}
                    {m.id === me.id && <Badge tone="muted">You</Badge>}
                    {m.banned ? <Badge tone="warn">Suspended</Badge> : !m.activated && <Badge tone="neutral">Invite pending</Badge>}
                  </p>
                  <p className="truncate text-[13px] text-mute">
                    {m.email} · <span className="capitalize">{m.role ?? "editor"}</span>
                    {m.lastSeen && <> · active {timeAgo(m.lastSeen)}</>}
                  </p>
                </div>
                {m.id !== me.id && <MemberActions member={m} />}
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
