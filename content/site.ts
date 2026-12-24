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

// Floating buttons on the home page. Seed/fallback only: edited in the admin (Site copy).
export const hireLinks = [
  { label: "Hire us on Contra", href: "https://contra.com/slaviq_studio" },
  { label: "Hire us on Fiverr", href: "https://www.fiverr.com/sellers/slaviqstudio" },
];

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
  {
    step: "Listen",
    body: "Two weeks inside your business. Customers, numbers, competitors, the awkward truths nobody puts in a brief.",
  },
  {
    step: "Decide",
    body: "One clear position and a plan with targets attached. If it can't be measured, it isn't in the plan.",
  },
  {
    step: "Build",
    body: "Identity, site, content and campaigns made by one senior team, in weekly drops you can react to.",
  },
  {
    step: "Grow",
    body: "We stay on, read the data and keep pushing what works. Growth is a habit, not a launch day.",
  },
] as const;
