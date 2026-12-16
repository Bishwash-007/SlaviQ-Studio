import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/dal";
import { getSettings } from "@/lib/admin/queries";
import { PageHeader, Skeleton } from "@/components/admin/ui";
import { ClientsForm, ContactForm, StatsForm, StepsForm } from "@/components/admin/site/SettingsForms";

export const metadata: Metadata = { title: "Site copy" };

export default function SitePage() {
  return (
    <>
      <PageHeader title="Site copy" description="Smaller pieces of content used across the site. Each section saves on its own." />
      <Suspense fallback={<Skeleton className="h-[600px] w-full" />}>
        <Settings />
      </Suspense>
    </>
  );
}

async function Settings() {
  await requireUser();
  const s = await getSettings();
  return (
    <div className="grid gap-3">
      <ContactForm initial={s.contact} />
      <StatsForm initial={s.stats} />
      <StepsForm initial={s.steps} />
      <ClientsForm initial={s.clients} />
    </div>
  );
}
