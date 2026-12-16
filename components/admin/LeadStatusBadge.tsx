import type { LeadStatus } from "@/lib/validation/admin/lead";
import { Badge } from "./ui";

const tone = { new: "signal", contacted: "neutral", qualified: "warn", won: "good", lost: "muted" } as const;
export const STATUS_LABEL: Record<LeadStatus, string> = {
  new: "New",
  contacted: "Contacted",
  qualified: "Qualified",
  won: "Won",
  lost: "Lost",
};

export function LeadStatusBadge({ status }: { status: LeadStatus }) {
  return <Badge tone={tone[status]}>{STATUS_LABEL[status]}</Badge>;
}
