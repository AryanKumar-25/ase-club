import type { Domain } from "./types";

// Descriptions are taken from the official content document, section 5.
// The Media description is the document's own text; "focus" lines are short paraphrases for compact cards.
export const domains: Domain[] = [
  {
    slug: "tech",
    name: "Tech",
    description:
      "The Tech Domain focuses on developing technical skills and transforming innovative ideas into practical solutions.",
    focus: "Turns ideas into working software.",
  },
  {
    slug: "pr-marketing",
    name: "PR & Marketing",
    description:
      "The PR & Marketing Domain focuses on building the club's identity, promoting its initiatives and strengthening its outreach. It manages communication, publicity, collaborations and marketing strategies.",
    focus: "Builds the club's identity and outreach.",
  },
  {
    slug: "media",
    name: "Media",
    description:
      "The Media Domain captures and showcases the club's activities, events and achievements through photography, videography and digital content.",
    focus: "Captures events in photo, video and digital content.",
  },
  {
    slug: "design",
    name: "Design",
    description:
      "The Design Domain brings ideas to life through creative visuals and impactful digital designs. It works on posters, banners, social media creative and other visual materials while maintaining the club's branding and identity.",
    focus: "Posters, banners and the club's visual identity.",
  },
  {
    slug: "documentation",
    name: "Documentation",
    description:
      "The Documentation Domain maintains organised records of the club's activities, events and achievements. It prepares reports and maintains official records.",
    focus: "Keeps reports and official records.",
  },
  {
    slug: "research",
    name: "Research",
    description:
      "The Research Domain encourages curiosity, exploration and continuous learning in emerging technologies and innovative concepts.",
    focus: "Explores emerging technologies.",
  },
];

export const domainBySlug = Object.fromEntries(domains.map((d) => [d.slug, d])) as Record<
  Domain["slug"],
  Domain
>;
