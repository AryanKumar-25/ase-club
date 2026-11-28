import { site, departmentNames } from "@/data/site";
import { domains } from "@/data/domains";
import { people } from "@/data/people";
import { events, iSolveWinners } from "@/data/events";
import { albums, staticPhotos } from "@/data/gallery";
import type { DatabaseState } from "@/data/types";

export function createInitialSeed(): DatabaseState {
  return {
    site: {
      shortName: site.shortName,
      name: site.name,
      institution: site.institution,
      location: site.location,
      headline: site.headline,
      subtitle: site.subtitle,
      introduction: site.introduction,
      vision: site.vision,
      mission: site.mission,
      objectives: [...site.objectives],
      coreCommitteeNote: site.coreCommitteeNote,
      social: {
        instagram: site.social.instagram,
        linkedin: site.social.linkedin,
      },
      email: site.email,
      contactPerson: site.contactPerson,
      tagline: site.tagline,
      iSolveUrl: site.iSolveUrl,
      iSolveCtaTitle: site.iSolveCtaTitle,
      iSolveCtaText: site.iSolveCtaText,
      iSolveCtaLabel: site.iSolveCtaLabel,
      url: site.url,
      departmentNames: { ...departmentNames },
    },
    domains: domains.map((d, index) => ({ ...d, sortOrder: index })),
    people: people.map((p, index) => ({ ...p, sortOrder: index })),
    events: events.map((e, index) => ({ ...e, sortOrder: index })),
    winners: iSolveWinners.map((w, index) => ({
      id: `winner-${index + 1}`,
      eventId: "i-solve",
      position: w.position,
      team: w.team,
      members: [...w.members],
      sortOrder: index,
    })),
    achievements: [],
    albums: [...albums],
    photos: staticPhotos.map((p) => ({ ...p })),
    applications: [],
    adminPasswordHash: null,
  };
}
