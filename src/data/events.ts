import type { ClubEvent } from "./types";

// Section 6 and 7 of the content document. Only I-SOLVE's description was provided;
// every other field is left empty so the site shows "To be confirmed".
// Add a new event by copying an object below. Events with a date in the future appear
// under "Upcoming", past dates under "Previous", and undated events under "Date to be confirmed".
export const events: ClubEvent[] = [
  {
    id: "i-solve",
    title: "I-SOLVE Hackathon",
    type: "Hackathon",
    description:
      "I-SOLVE is a hackathon initiative that brings participants together to understand real-world challenges and develop technology-based solutions through teamwork and innovation.",
  },
  {
    id: "event-template",
    title: "[Event name]",
    type: "Technical session",
    description: "Placeholder — replace with the event description from the content document template (section 6.1).",
    keyActivities: ["[Key activity]"],
    outcome: "[Outcome]",
    placeholder: true,
  },
];

// I-SOLVE winners (section 7). Empty until provided.
export const iSolveWinners: { position: string; team: string; members: string[] }[] = [];
