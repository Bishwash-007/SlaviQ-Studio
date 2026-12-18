// Seed data only: imported once into Neon by scripts/seed.ts. The live site reads lib/content.ts.
export type Project = {
  slug: string;
  client: string;
  title: string;
  year: string;
  services: string[];
  image: string;
  summary: string;
  challenge: string;
  approach: string[];
  results: { value: string; label: string }[];
};

// Stand-in case studies. Replace copy and images in public/work/ with real projects.
export const projects: Project[] = [
  {
    slug: "northwind",
    client: "Northwind Coffee",
    title: "From corner café to national roaster",
    year: "2026",
    services: ["Brand Identity", "Web Design"],
    image: "/work/northwind.jpg",
    summary: "A rebrand and online store that took a single café into 140 stockists.",
    challenge:
      "Northwind made some of the best coffee in town, and nobody outside town knew. Their packaging looked homemade and their online shop sold fewer than ten bags a week.",
    approach: [
      "Repositioned the brand around the roasting craft rather than the café.",
      "Built a bold, type-led identity that holds up on a supermarket shelf.",
      "Launched a subscription-first store with a three-step checkout.",
    ],
    results: [
      { value: "11×", label: "Online revenue in 12 months" },
      { value: "140", label: "New wholesale stockists" },
      { value: "38%", label: "Orders on subscription" },
    ],
  },
  {
    slug: "halden",
    client: "Halden & Co",
    title: "A law firm people actually remember",
    year: "2026",
    services: ["Brand Identity", "Graphic Design"],
    image: "/work/halden.jpg",
    summary: "Repositioning a 40-year-old practice for founders, not just corporates.",
    challenge:
      "Halden was losing pitches to younger firms that looked more approachable. Their brand said 'expensive and slow' before anyone met them.",
    approach: [
      "Interviewed 30 clients to find why they stayed, and wrote the story around it.",
      "Replaced the crest with a confident wordmark and a warm, plain-English voice.",
      "Rebuilt the pitch deck so partners could tell the same story.",
    ],
    results: [
      { value: "+46%", label: "Pitch win rate" },
      { value: "2×", label: "Founder-led clients" },
      { value: "6 wks", label: "From kickoff to launch" },
    ],
  },
  {
    slug: "kora",
    client: "Kora",
    title: "Launching a wellness app into a crowded store",
    year: "2025",
    services: ["Social Media Design", "Web Design"],
    image: "/work/kora.jpg",
    summary: "Launch campaign and site that reached the top 20 in Health & Fitness.",
    challenge:
      "Kora's app was great, but the category is noisy and their launch budget was a fraction of the competition's.",
    approach: [
      "Found one sharp angle, 'ten minutes, no guilt', and cut everything else.",
      "Ran creator partnerships before paid media to build cheap social proof.",
      "Designed a landing page that let people try a session before downloading.",
    ],
    results: [
      { value: "Top 20", label: "Health & Fitness chart" },
      { value: "-54%", label: "Cost per install vs. plan" },
      { value: "210k", label: "Downloads in 90 days" },
    ],
  },
  {
    slug: "verde",
    client: "Verde Labs",
    title: "Making climate tech make sense",
    year: "2025",
    services: ["Brand Identity", "Social Media Design"],
    image: "/work/verde.jpg",
    summary: "Brand and content engine for a carbon-measurement start-up.",
    challenge:
      "Investors loved the science. Buyers didn't understand it. Sales cycles were dragging past nine months.",
    approach: [
      "Wrote a messaging ladder that goes from 'why it matters' to 'how it works'.",
      "Created an identity system built on data visualisation.",
      "Set up a monthly content programme that sales could actually use.",
    ],
    results: [
      { value: "-40%", label: "Sales cycle length" },
      { value: "$18M", label: "Series A raised after relaunch" },
      { value: "3.1×", label: "Inbound demo requests" },
    ],
  },
  {
    slug: "atlas",
    client: "Atlas Freight",
    title: "Logistics with a personality",
    year: "2024",
    services: ["Brand Identity", "Web Design"],
    image: "/work/atlas.jpg",
    summary: "A rebrand and quoting tool that moved sales from phone to web.",
    challenge:
      "Every quote needed a phone call. The team was buried, and younger customers just went elsewhere.",
    approach: [
      "Gave a grey industry a confident orange-and-black identity.",
      "Designed an instant-quote flow that handles 80% of requests.",
      "Rolled the brand out across 220 trucks and three depots.",
    ],
    results: [
      { value: "68%", label: "Quotes now self-serve" },
      { value: "+29%", label: "New customer revenue" },
      { value: "220", label: "Fleet vehicles rebranded" },
    ],
  },
  {
    slug: "lumen",
    client: "Lumen",
    title: "A lighting brand built for Instagram and showrooms",
    year: "2024",
    services: ["Social Media Design", "Brand Identity"],
    image: "/work/lumen.jpg",
    summary: "Content and paid social that turned a design studio into a DTC brand.",
    challenge:
      "Lumen sold through architects only. They wanted direct customers without cheapening the brand.",
    approach: [
      "Shot a product library styled like an interiors magazine.",
      "Built an always-on paid social programme with weekly creative tests.",
      "Created a 'designer's pick' email series for high-intent browsers.",
    ],
    results: [
      { value: "4.2×", label: "Return on ad spend" },
      { value: "52%", label: "Revenue now direct" },
      { value: "+120k", label: "New followers" },
    ],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
