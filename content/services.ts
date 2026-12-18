// Seed data only: imported once into Neon by scripts/seed.ts. The live site reads lib/content.ts.
export type Service = {
  slug: string;
  title: string;
  short: string;
  body: string;
  deliverables: string[];
};

export const services: Service[] = [
  {
    slug: "brand-identity",
    title: "Brand Identity",
    short: "Logos, brand systems & visual direction.",
    body: "The foundation everything else is built on. We shape how your brand looks, feels and shows up, then turn it into a system that stays consistent wherever it lives.",
    deliverables: ["Logo design", "Brand systems", "Visual direction", "Typography & colour", "Brand guidelines"],
  },
  {
    slug: "graphic-design",
    title: "Graphic Design",
    short: "Marketing materials, print & digital creatives.",
    body: "Everything your brand puts into the world, designed with the same care as the logo. From a business card to a billboard, it should all feel unmistakably yours.",
    deliverables: ["Marketing materials", "Print design", "Digital creatives", "Presentations", "Posters & flyers"],
  },
  {
    slug: "social-media-design",
    title: "Social Media Design",
    short: "Scroll-stopping content & campaign visuals.",
    body: "Feeds move fast. We design content that makes people stop, look twice and remember who made it, built on templates your team can keep using.",
    deliverables: ["Post & story design", "Campaign visuals", "Content templates", "Profile & highlight covers", "Ad creatives"],
  },
  {
    slug: "web-design",
    title: "Web Design",
    short: "Modern websites & engaging digital experiences.",
    body: "Websites that look as good as your brand deserves and work just as hard. Clear, fast and memorable, from the first scroll to the last click.",
    deliverables: ["Website design", "Landing pages", "UI design", "Responsive layouts", "Web development"],
  },
];
