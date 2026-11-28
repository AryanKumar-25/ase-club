export type DomainSlug =
  | "tech"
  | "pr-marketing"
  | "media"
  | "design"
  | "documentation"
  | "research"
  | (string & {});

export type RoleTitle =
  | "Faculty Coordinator"
  | "President"
  | "Vice President"
  | "General Secretary"
  | "Domain Lead"
  | "Member";

export interface Role {
  title: RoleTitle;
  domain?: DomainSlug;
}

export interface SocialLinks {
  linkedin?: string;
  github?: string;
  instagram?: string;
  website?: string;
  email?: string;
}

export interface Person {
  id: string;
  name: string;
  department: string | null;
  year: number | null;
  roles: Role[];
  /** Faculty only, e.g. "Assistant Professor, ..." */
  designation?: string;
  /** Image URL or path under /public or /api/media/... */
  photo?: string;
  bio?: string;
  links?: SocialLinks;
  sortOrder?: number;
}

export interface Domain {
  slug: DomainSlug;
  name: string;
  description: string;
  /** Short line used on compact cards */
  focus: string;
  sortOrder?: number;
}

export interface ClubEvent {
  id: string;
  title: string;
  type: "Hackathon" | "Workshop" | "Technical session" | "Other";
  /** ISO date (YYYY-MM-DD). Leave undefined while unconfirmed. */
  date?: string;
  endDate?: string;
  venue?: string;
  description: string;
  keyActivities?: string[];
  outcome?: string;
  organisers?: string;
  participants?: string;
  registrationUrl?: string;
  reportUrl?: string;
  photosUrl?: string;
  image?: string;
  /** True for template entries that stand in for content not yet provided */
  placeholder?: boolean;
  sortOrder?: number;
}

export interface EventWinner {
  id: string;
  eventId: string;
  position: string;
  team: string;
  members: string[];
  project?: string;
  sortOrder?: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  date?: string;
  category?: string;
  members?: string[];
  link?: string;
  image?: string;
}

export interface GalleryPhoto {
  id: string;
  /** Full image URL, /api/media/... path, or a path under /public */
  src: string;
  caption?: string;
  album: string;
  /** Who took or shared the photo, if known */
  credit?: string;
  createdAt?: string;
}

export interface SiteSettings {
  shortName: string;
  name: string;
  institution: string;
  location: string;
  headline: string;
  subtitle: string;
  introduction: string;
  vision: string;
  mission: string;
  objectives: string[];
  coreCommitteeNote: string;
  social: {
    instagram: string;
    linkedin: string;
    github?: string;
    website?: string;
  };
  email: string | null;
  contactPerson: string | null;
  tagline: string | null;
  iSolveUrl: string | null;
  iSolveCtaTitle: string;
  iSolveCtaText: string;
  iSolveCtaLabel: string;
  url: string;
  departmentNames: Record<string, string>;
}

export type ApplicationStatus = "pending" | "shortlisted" | "accepted" | "rejected";

export interface ApplicationInput {
  name: string;
  email: string;
  department: string;
  year: number;
  domain_preference: string;
  second_preference?: string | null;
  message?: string | null;
}

export interface ApplicationRecord extends ApplicationInput {
  id: string;
  created_at: string;
  status: ApplicationStatus;
  notes?: string | null;
}

export interface DatabaseState {
  site: SiteSettings;
  domains: Domain[];
  people: Person[];
  events: ClubEvent[];
  winners: EventWinner[];
  achievements: Achievement[];
  albums: string[];
  photos: GalleryPhoto[];
  applications: ApplicationRecord[];
  adminPasswordHash?: string | null;
}
