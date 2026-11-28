export type DomainSlug =
  | "tech"
  | "pr-marketing"
  | "media"
  | "design"
  | "documentation"
  | "research";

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
  /** Path under /public, e.g. "/team/akshat-shaurya.jpg" */
  photo?: string;
  bio?: string;
  links?: SocialLinks;
}

export interface Domain {
  slug: DomainSlug;
  name: string;
  description: string;
  /** Short line used on compact cards */
  focus: string;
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
}

export interface GalleryPhoto {
  id: string;
  /** Full image URL, or a path under /public such as "/gallery/isolve-01.jpg" */
  src: string;
  caption?: string;
  album: string;
  /** Who took or shared the photo, if known */
  credit?: string;
}
