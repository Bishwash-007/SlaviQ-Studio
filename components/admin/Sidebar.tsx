"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wordmark } from "@/components/ui/QTail";
import { Icon, type IconName } from "./icons";
import { cx } from "./ui";

const NAV: { href: string; label: string; icon: IconName }[] = [
  { href: "/admin", label: "Overview", icon: "overview" },
  { href: "/admin/leads", label: "Leads", icon: "leads" },
  { href: "/admin/work", label: "Work", icon: "work" },
  { href: "/admin/services", label: "Services", icon: "services" },
  { href: "/admin/about", label: "About page", icon: "team" },
  { href: "/admin/site", label: "Site copy", icon: "site" },
  { href: "/admin/media", label: "Media", icon: "media" },
];

type LinkProps = { href: string; label: string; icon: IconName; badge?: ReactNode };

/** Reads the URL for the active state; falls back to an inactive link while it streams in. */
export function NavLink(props: LinkProps) {
  return (
    <Suspense fallback={<NavLinkView {...props} pathname={null} />}>
      <ActiveNavLink {...props} />
    </Suspense>
  );
}

function ActiveNavLink(props: LinkProps) {
  return <NavLinkView {...props} pathname={usePathname()} />;
}

function NavLinkView({ href, label, icon, badge, pathname }: LinkProps & { pathname: string | null }) {
  const active = pathname !== null && (href === "/admin" ? pathname === href : pathname.startsWith(href));
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cx(
        "flex h-9 items-center gap-3 rounded-md px-2.5 text-sm transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-signal",
        active ? "bg-ink-3 text-bone" : "text-mute hover:bg-ink-3/60 hover:text-bone",
      )}
    >
      <Icon name={icon} className={active ? "text-signal" : undefined} />
      <span className="flex-1">{label}</span>
      {badge}
    </Link>
  );
}

/**
 * Admin navigation. Static links render in the prerendered shell; slots that
 * need the session (lead count, Team link, user menu) stream in.
 */
export function Sidebar({ leadsBadge, adminLinks, user }: { leadsBadge: ReactNode; adminLinks: ReactNode; user: ReactNode }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const nav = (
    <>
      <nav aria-label="Admin" className="grid gap-0.5">
        {NAV.map((item) => (
          <NavLink key={item.href} {...item} badge={item.href === "/admin/leads" ? leadsBadge : undefined} />
        ))}
        {adminLinks}
      </nav>
      <div className="mt-auto grid gap-1 border-t border-line pt-4">
        <Link href="/" target="_blank" className="flex h-9 items-center gap-3 rounded-md px-2.5 text-sm text-mute hover:bg-ink-3/60 hover:text-bone">
          <Icon name="external" />
          View site
        </Link>
        {user}
      </div>
    </>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line bg-ink/95 px-4 backdrop-blur lg:hidden">
        <Link href="/admin" aria-label="Admin home">
          <Wordmark className="h-4 w-auto" />
        </Link>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="admin-sheet"
          className="grid size-10 place-items-center rounded-md text-bone hover:bg-ink-3"
        >
          <Icon name={open ? "close" : "menu"} />
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        </button>
      </div>
      {open && (
        <div
          id="admin-sheet"
          // Any link tap inside the sheet closes it.
          onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}
          className="fixed inset-x-0 bottom-0 top-14 z-40 flex flex-col overflow-y-auto bg-ink px-3 py-4 lg:hidden">
          {nav}
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-svh w-60 shrink-0 flex-col border-r border-line px-3 py-5 lg:flex">
        <Link href="/admin" aria-label="Admin home" className="mb-8 px-2.5">
          <Wordmark className="h-[18px] w-auto" />
        </Link>
        {nav}
      </aside>
    </>
  );
}

