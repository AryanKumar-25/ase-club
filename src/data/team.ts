import { people } from "./people";
import { domains } from "./domains";
import type { DomainSlug, Person, RoleTitle } from "./types";

export const roleRank: Record<RoleTitle, number> = {
  "Faculty Coordinator": 0,
  President: 1,
  "Vice President": 2,
  "General Secretary": 3,
  "Domain Lead": 4,
  Member: 5,
};

export function primaryRole(p: Person) {
  return [...p.roles].sort((a, b) => roleRank[a.title] - roleRank[b.title])[0];
}

export function personDomains(p: Person): DomainSlug[] {
  return Array.from(new Set(p.roles.map((r) => r.domain).filter(Boolean))) as DomainSlug[];
}

export function roleLabel(p: Person) {
  return p.roles
    .map((r) => (r.title === "Domain Lead" && r.domain ? `${domains.find((d) => d.slug === r.domain)?.name} Lead` : r.title))
    .join(" and ");
}

export const faculty = people.filter((p) => p.roles.some((r) => r.title === "Faculty Coordinator"));
export const core = (["President", "Vice President", "General Secretary"] as RoleTitle[]).flatMap((t) =>
  people.filter((p) => p.roles.some((r) => r.title === t)),
);

export function domainLead(slug: DomainSlug): Person | undefined {
  return people.find((p) => p.roles.some((r) => r.title === "Domain Lead" && r.domain === slug));
}

export function domainMembers(slug: DomainSlug): Person[] {
  return people.filter((p) => p.roles.some((r) => r.title === "Member" && r.domain === slug));
}

/** Students in the club (excludes faculty), counting each listed entry once. */
export const studentCount = people.filter((p) => !p.roles.some((r) => r.title === "Faculty Coordinator")).length;
export const departmentCount = new Set(people.map((p) => p.department).filter(Boolean)).size;

export const filterableRoles: RoleTitle[] = [
  "Faculty Coordinator",
  "President",
  "Vice President",
  "General Secretary",
  "Domain Lead",
  "Member",
];
