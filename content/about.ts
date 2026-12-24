// About page copy. Seed data and fallback only: the live values are edited in the
// admin (About page) and read via lib/content.ts. An image id of null means the
// static photo in public/about/ is shown.
export const aboutIntro = {
  title: "Small studio. Big appetite.",
  intro:
    "SlaviQ is an independent creative studio. We turn ambitious ideas into distinctive brands and digital experiences: built on strategy, finished with care, designed to stand out.",
  imageId: null,
};

export const aboutValues = {
  label: "What we value",
  items: [
    { title: "Don't blend in", body: "Safe design is forgettable design. Every brand we touch should be recognizable at a glance." },
    { title: "Ideas with a reason", body: "Creativity backed by strategy. Every choice we make has a why behind it." },
    { title: "Less, but louder", body: "Minimal, purposeful and impactful. If an element doesn't earn its place, it goes." },
    { title: "Details are the work", body: "Attention to every detail, from the first sketch to the final file." },
  ],
};

export const aboutTeam = {
  label: "Who you'll work with",
  heading: "One studio. Every skill your brand needs.",
  roles: ["Brand identity", "Logo design", "Graphic design", "Print & digital", "Social media design", "Web design"],
  imageId: null,
};

export const aboutTimeline = {
  heading: "How we got here",
  label: "The story so far",
  items: [
    { year: "Day 1", title: "Two people, one laptop", body: "SlaviQ starts as a freelance pair doing brand work for friends' businesses." },
    { year: "Month 6", title: "First growth retainer", body: "A client asks us to stay on after launch. We learn that the real work starts after go-live." },
    { year: "Year 1", title: "Strategy joins the table", body: "We stop taking briefs at face value and start every project with research." },
    { year: "Today", title: "One senior team", body: "Strategists, designers, marketers and developers working as one unit, remote-first." },
    { year: "Next", title: "Your business", body: "The best chapter is usually the one we write with the next client. Could be you." },
  ],
};

// Empty on purpose: the "Meet the team" section stays hidden until people are added in the admin.
export const aboutPeople: {
  label: string;
  heading: string;
  members: { name: string; role: string; bio: string; imageId: string | null }[];
} = {
  label: "The people behind the work",
  heading: "Meet the team",
  members: [],
};

/** Shown when no image has been chosen in the admin. */
export const aboutFallbackImages = {
  intro: { url: "/about/studio.jpg", alt: "The SlaviQ studio desk" },
  team: { url: "/about/team.jpg", alt: "A SlaviQ team member at work" },
};
