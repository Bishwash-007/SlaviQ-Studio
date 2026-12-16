import type { Metadata } from "next";
import { Suspense } from "react";
import { Sidebar, NavLink } from "@/components/admin/Sidebar";
import { UserMenu } from "@/components/admin/UserMenu";
import { requireUser } from "@/lib/dal";
import { countNewLeads } from "@/lib/admin/queries";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s — SlaviQ Admin" },
  robots: { index: false, follow: false },
};

async function LeadsBadge() {
  await requireUser();
  const n = await countNewLeads();
  if (!n) return null;
  return (
    <span className="rounded-full bg-signal px-1.5 text-[11px] font-semibold leading-[18px] text-ink">
      {n}
      <span className="sr-only"> new</span>
    </span>
  );
}

async function AdminLinks() {
  const user = await requireUser();
  return user.role === "admin" ? <NavLink href="/admin/team" label="Team" icon="team" /> : null;
}

async function CurrentUser() {
  const { name, email, role } = await requireUser();
  return <UserMenu name={name} email={email} role={role} />;
}

/**
 * Admin shell. Auth is enforced per page and per action (lib/dal.ts), not
 * here: layouts don't re-render on every navigation.
 */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="min-h-svh text-sm lg:flex">
      <Sidebar
        leadsBadge={
          <Suspense>
            <LeadsBadge />
          </Suspense>
        }
        adminLinks={
          <Suspense>
            <AdminLinks />
          </Suspense>
        }
        user={
          <Suspense fallback={<div className="h-12" />}>
            <CurrentUser />
          </Suspense>
        }
      />
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
