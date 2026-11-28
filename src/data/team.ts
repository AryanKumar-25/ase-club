import { people as staticPeople } from "./people";
import { domains as staticDomains } from "./domains";
import type { Domain, DomainSlug, Person, RoleTitle } from "./types";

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

export function roleLabel(p: Person, domainsList: Domain[] = staticDomains) {
  if (!p.roles.length) return "Member";
  return p.roles
    .map((r) => (r.title === "Domain Lead" && r.domain ? `${domainsList.find((d) => d.slug === r.domain)?.name ?? r.domain} Lead` : r.title))
    .join(" and ");
}

export function computeTeamGroups(peopleList: Person[]) {
  const faculty = peopleList.filter((p) => p.roles.some((r) => r.title === "Faculty Coordinator"));
  const core = (["President", "Vice President", "General Secretary"] as RoleTitle[]).flatMap((t) =>
    peopleList.filter((p) => p.roles.some((r) => r.title === t)),
  );
  const studentCount = peopleList.filter((p) => !p.roles.some((r) => r.title === "Faculty Coordinator")).length;
  const departmentCount = new Set(peopleList.map((p) => p.department).filter(Boolean)).size;
  return { faculty, core, studentCount, departmentCount };
}

export const faculty = staticPeople.filter((p) => p.roles.some((r) => r.title === "Faculty Coordinator"));
export const core = (["President", "Vice President", "General Secretary"] as RoleTitle[]).flatMap((t) =>
  staticPeople.filter((p) => p.roles.some((r) => r.title === t)),
);

export function domainLead(slug: DomainSlug, peopleList: Person[] = staticPeople): Person | undefined {
  return peopleList.find((p) => p.roles.some((r) => r.title === "Domain Lead" && r.domain === slug));
}

export function domainMembers(slug: DomainSlug, peopleList: Person[] = staticPeople): Person[] {
  return peopleList.filter((p) => p.roles.some((r) => r.title === "Member" && r.domain === slug));
}

/** Students in the club (excludes faculty), counting each listed entry once. */
export const studentCount = staticPeople.filter((p) => !p.roles.some((r) => r.title === "Faculty Coordinator")).length;
export const departmentCount = new Set(staticPeople.map((p) => p.department).filter(Boolean)).size;

export const filterableRoles: RoleTitle[] = [
  "Faculty Coordinator",
  "President",
  "Vice President",
  "General Secretary",
  "Domain Lead",
  "Member",
];
