// Club-wide content from the official content document (sections 1, 2 and 9).
export const site = {
  shortName: "ASE",
  name: "Advanced Software Engineering",
  institution: "Nitte Meenakshi Institute of Technology (NMIT)",
  location: "Bengaluru, Karnataka",
  // Hero copy supplied in the website brief.
  headline: "Building Beyond Code.",
  subtitle: "A community of developers, engineers, and innovators turning ideas into technology.",
  introduction:
    "The ASE Club at NMIT is a student-focused technical community that aims to encourage learning, collaboration and technical exploration of trending technologies. Through events, technical sessions and collaborative activities, the club provides students with opportunities to develop technical knowledge, creativity, teamwork and problem-solving skills.",
  vision:
    "To build an active and collaborative student tech community that promotes excellence, innovation and continuous learning.",
  mission:
    "To provide students with opportunities to learn trending technologies, gain practical experience, collaborate across domains and participate in meaningful technical activities.",
  objectives: [
    "Encourage hands-on learning through workshops, projects and technical events.",
    "Create opportunities for students to explore different technology domains.",
    "Promote teamwork, innovation, communication and problem-solving.",
    "Initiate leadership qualities in students.",
  ],
  coreCommitteeNote: "The core committee coordinates the club's activities, events and student participation.",
  social: {
    instagram: "https://www.instagram.com/ase.nmit/",
    linkedin: "https://www.linkedin.com/in/ase-nmit-48b2b52b2/",
  },
  // Not provided yet in the content document — fill these in when available.
  email: null as string | null,
  contactPerson: null as string | null,
  tagline: null as string | null,
  // External I-SOLVE event website URL (editable in /admin).
  iSolveUrl: null as string | null,
  iSolveCtaTitle: "Ready for I-SOLVE?",
  iSolveCtaText: "Visit the official I-SOLVE website for problem statements, schedule, guidelines and registrations.",
  iSolveCtaLabel: "Explore I-SOLVE",
  url: "https://example.com", // TODO: replace with the club website URL for SEO metadata
};

export const departmentNames: Record<string, string> = {
  CSE: "Computer Science & Engineering",
  ISE: "Information Science & Engineering",
  ECE: "Electronics & Communication Engineering",
  AIML: "Artificial Intelligence & Machine Learning",
  AIDS: "AI & Data Science",
  CSBS: "Computer Science & Business Systems",
  VLSI: "VLSI",
  MEC: "Mechanical (MEC)",
};
