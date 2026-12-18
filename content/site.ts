// name/url/tagline/description/nav are used directly by the site.
// email/location/socials, stats, clients and steps are seed data only: the live
// values are edited in the admin (Site copy) and read via lib/content.ts.
export const site = {
  name: "SlaviQ Studio",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.slaviqstudio.com",
  tagline: "Built to stand out.",
  description:
    "SlaviQ Studio is an independent creative studio turning ambitious ideas into distinctive brands and digital experiences.",
  email: "slaviqstudio@gmail.com",
  location: "Remote — working worldwide",
  socials: [
    { label: "Instagram", href: "https://instagram.com" },
    { label: "LinkedIn", href: "https://linkedin.com" },
    { label: "Behance", href: "https://behance.net" },
  ],
  nav: [
    { label: "Work", href: "/work" },
    { label: "Services", href: "/services" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
} as const;

export const stats = [
  { value: 3.4, suffix: "×", decimals: 1, label: "Average revenue lift in year one" },
  { value: 62, suffix: "", decimals: 0, label: "Brands launched or relaunched" },
  { value: 91, suffix: "%", decimals: 0, label: "Clients who stay past the first project" },
  { value: 12, suffix: "", decimals: 0, label: "Countries we have shipped work in" },
] as const;

export const clients = [
  "Northwind",
  "Halden & Co",
  "Kora",
  "Verde Labs",
  "Atlas Freight",
  "Lumen",
  "Oakline",
  "Morrow",
  "Fieldnote",
  "Parallel",
] as const;

export const steps = [
  { step: "Think", body: "Creativity backed by strategy. Every idea starts with who it's for and what it needs to do." },
  { step: "Distil", body: "Minimal, purposeful and impactful design. If something doesn't earn its place, it goes." },
  { step: "Refine", body: "Attention to every detail, from the spacing in a logo to the last pixel on a page." },
  { step: "Talk", body: "Clear communication and collaborative workflows. You always know where things stand." },
  { step: "Deliver", body: "Quality-driven execution from concept to completion, finished properly and on time." },
] as const;
