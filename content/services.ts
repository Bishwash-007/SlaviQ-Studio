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
    slug: "strategy",
    title: "Strategy",
    short: "Find the gap only you can own.",
    body: "We dig into your market, customers and numbers until the position is obvious. You leave with a plan your whole team can repeat in one sentence, and targets to hold us to.",
    deliverables: [
      "Market & competitor audit",
      "Customer research",
      "Positioning & messaging",
      "Growth roadmap",
      "Pricing & offer design",
    ],
  },
  {
    slug: "branding",
    title: "Branding",
    short: "Look like the leader before you are one.",
    body: "Names, identities and systems built to be used, not admired in a PDF. Every piece is designed for the places your brand actually lives: feeds, shelves, decks and inboxes.",
    deliverables: [
      "Naming",
      "Visual identity",
      "Brand guidelines",
      "Tone of voice",
      "Packaging & print",
    ],
  },
  {
    slug: "marketing",
    title: "Marketing",
    short: "Get in front of the right people, often.",
    body: "Campaigns, content and paid media run by people who read the dashboards. We test fast, cut what doesn't earn its keep and scale what does.",
    deliverables: [
      "Campaign concepts",
      "Paid social & search",
      "Content & social",
      "Email & lifecycle",
      "Analytics & reporting",
    ],
  },
  {
    slug: "digital",
    title: "Digital",
    short: "Websites that sell while you sleep.",
    body: "Fast, considered websites and landing pages that turn attention into revenue. Designed and built in-house, then tuned with real visitor data.",
    deliverables: [
      "Web design & build",
      "E-commerce",
      "Landing pages",
      "Conversion optimisation",
      "SEO foundations",
    ],
  },
];
