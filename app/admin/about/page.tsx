import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/dal";
import { getSettings, listMedia } from "@/lib/admin/queries";
import { PageHeader, Skeleton, buttonClass } from "@/components/admin/ui";
import { Icon } from "@/components/admin/icons";
import { IntroForm, PeopleForm, TeamForm, TimelineForm, ValuesForm } from "@/components/admin/about/AboutForms";
import { aboutFallbackImages } from "@/content/about";

export const metadata: Metadata = { title: "About page" };

export default function AboutAdminPage() {
  return (
    <>
      <PageHeader
        title="About page"
        description="Everything on the public About page. Each section saves on its own. The numbers at the bottom are edited under Site copy."
        actions={
          <Link href="/about" target="_blank" className={buttonClass("ghost", "sm")}>
            <Icon name="external" width={14} height={14} /> View on site
          </Link>
        }
      />
      <Suspense fallback={<Skeleton className="h-[600px] w-full" />}>
        <AboutSettings />
      </Suspense>
    </>
  );
}

async function AboutSettings() {
  await requireUser();
  const [s, media] = await Promise.all([getSettings(), listMedia()]);
  const picker = media.map(({ id, url, alt, width, height }) => ({ id, url, alt, width, height }));
  return (
    <div className="grid gap-3">
      <IntroForm initial={s.aboutIntro} media={picker} fallback={aboutFallbackImages.intro} />
      <ValuesForm initial={s.aboutValues} />
      <TeamForm initial={s.aboutTeam} media={picker} fallback={aboutFallbackImages.team} />
      <PeopleForm initial={s.aboutPeople} media={picker} />
      <TimelineForm initial={s.aboutTimeline} />
    </div>
  );
}
