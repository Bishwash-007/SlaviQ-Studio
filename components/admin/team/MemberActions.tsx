"use client";

import { useState, useTransition } from "react";
import { removeMember, resendInvite, setMemberBanned, setMemberRole } from "@/app/admin/team/actions";
import { Button, cx, inputBase } from "@/components/admin/ui";

type Member = { id: string; name: string; role: string | null; banned: boolean | null; activated: boolean };

export function MemberActions({ member }: { member: Member }) {
  const [pending, start] = useTransition();
  const [note, setNote] = useState<string | null>(null);
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, done?: string) =>
    start(async () => {
      const res = await fn();
      setNote(res.ok ? (done ?? null) : (res.error ?? "Failed"));
    });

  return (
    <div className={cx("flex flex-wrap items-center justify-end gap-2", pending && "opacity-60")}>
      {note && <span className="text-[12px] text-mute">{note}</span>}
      <select
        aria-label={`Role for ${member.name}`}
        defaultValue={member.role ?? "editor"}
        disabled={pending}
        onChange={(e) => run(() => setMemberRole({ userId: member.id, role: e.target.value }), "Role updated")}
        className={cx(inputBase, "h-8 py-0 pr-8 text-[13px]")}
      >
        <option value="editor">Editor</option>
        <option value="admin">Admin</option>
      </select>
      {!member.activated && !member.banned && (
        <Button size="sm" disabled={pending} onClick={() => run(() => resendInvite({ userId: member.id }), "Invite re-sent")}>
          Resend invite
        </Button>
      )}
      <Button
        size="sm"
        disabled={pending}
        onClick={() => run(() => setMemberBanned({ userId: member.id, banned: !member.banned }))}
      >
        {member.banned ? "Restore access" : "Suspend"}
      </Button>
      <Button
        size="sm"
        variant="danger"
        disabled={pending}
        onClick={() => {
          if (confirm(`Remove ${member.name} from the team? Their notes stay, unattributed.`)) run(() => removeMember({ userId: member.id }));
        }}
      >
        Remove
      </Button>
    </div>
  );
}
