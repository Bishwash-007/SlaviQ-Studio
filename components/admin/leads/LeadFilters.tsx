"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { inputBase, inputClass, cx } from "@/components/admin/ui";
import { LEAD_STATUSES } from "@/lib/validation/admin/lead";
import { BUDGET_OPTIONS, SERVICE_OPTIONS } from "@/lib/validation/contact";
import { STATUS_LABEL } from "@/components/admin/LeadStatusBadge";

/** Filters live in the URL so views are shareable and the back button works. */
export function LeadFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();
  const [q, setQ] = useState(params.get("q") ?? "");

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    start(() => router.replace(`${pathname}?${next}`, { scroll: false }));
  };

  // Debounced search.
  useEffect(() => {
    if (q === (params.get("q") ?? "")) return;
    const t = setTimeout(() => update("q", q.trim()), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const select = cx(inputBase, "h-9 py-0 pr-8");
  return (
    <div className={cx("flex flex-wrap items-center gap-2 transition-opacity", pending && "opacity-60")}>
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search name, email, company"
        aria-label="Search leads"
        className={cx(inputClass, "h-9 w-full sm:w-72")}
      />
      <select aria-label="Status" className={select} value={params.get("status") ?? ""} onChange={(e) => update("status", e.target.value)}>
        <option value="">All statuses</option>
        {LEAD_STATUSES.map((s) => (
          <option key={s} value={s}>
            {STATUS_LABEL[s]}
          </option>
        ))}
      </select>
      <select aria-label="Service" className={select} value={params.get("service") ?? ""} onChange={(e) => update("service", e.target.value)}>
        <option value="">All services</option>
        {SERVICE_OPTIONS.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
      <select aria-label="Budget" className={select} value={params.get("budget") ?? ""} onChange={(e) => update("budget", e.target.value)}>
        <option value="">All budgets</option>
        {BUDGET_OPTIONS.map((b) => (
          <option key={b}>{b}</option>
        ))}
      </select>
    </div>
  );
}
