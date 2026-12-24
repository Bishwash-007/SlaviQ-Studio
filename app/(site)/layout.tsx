import { site } from "@/content/site";
import { getSiteSettings } from "@/lib/content";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { RouteChange } from "@/components/motion/RouteChange";
import { Preloader } from "@/components/motion/Preloader";
import { Cursor } from "@/components/motion/Cursor";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { HireButtons } from "@/components/layout/HireButtons";

/** Marketing chrome: smooth scroll, nav, footer, cursor, preloader. Admin routes don't get it. */
export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const { contact, hireLinks } = await getSiteSettings();
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    url: site.url,
    email: contact.email,
    description: site.description,
    sameAs: contact.socials.map((s) => s.href),
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      <RouteChange />
      <Nav email={contact.email} />
      <SmoothScroll>
        <main id="main">{children}</main>
        <Footer />
      </SmoothScroll>
      <HireButtons links={hireLinks} />
      <Cursor />
      <Preloader />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
