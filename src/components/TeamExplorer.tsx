"use client";

import { useCallback, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search } from "lucide-react";
import { people as staticPeople } from "@/data/people";
import { domains as staticDomains } from "@/data/domains";
import { departmentNames as staticDepartmentNames } from "@/data/site";
import type { Domain, DomainSlug, Person, RoleTitle } from "@/data/types";
import { computeTeamGroups, personDomains } from "@/data/team";
import PortraitCard from "./PortraitCard";
import MemberModal from "./MemberModal";

type DomainFilter = DomainSlug | "all";
type RoleFilter = RoleTitle | "all";

const isFaculty = (p: Person) => p.roles.some((r) => r.title === "Faculty Coordinator");
const teamRoles: RoleTitle[] = ["President", "Vice President", "General Secretary", "Domain Lead", "Member"];
const coreTitles: RoleTitle[] = ["President", "Vice President", "General Secretary"];

function coreTitle(p: Person) {
  return p.roles.find((r) => coreTitles.includes(r.title))!.title;
}
function domainRole(p: Person, d: DomainSlug) {
  return p.roles.find((r) => r.domain === d)!.title;
}

export default function TeamExplorer({
  initialPeople = staticPeople,
  initialDomains = staticDomains,
  coreCommitteeNote = "The core committee coordinates the club's activities, events and student participation.",
  departmentNames = staticDepartmentNames,
}: {
  initialPeople?: Person[];
  initialDomains?: Domain[];
  coreCommitteeNote?: string;
  departmentNames?: Record<string, string>;
}) {
  const [query, setQuery] = useState("");
  const [domain, setDomain] = useState<DomainFilter>("all");
  const [role, setRole] = useState<RoleFilter>("all");
  const [open, setOpen] = useState<Person | null>(null);
  const onOpen = useCallback((p: Person) => setOpen(p), []);
  const onClose = useCallback(() => setOpen(null), []);

  const { core } = useMemo(() => computeTeamGroups(initialPeople), [initialPeople]);

  const q = query.trim().toLowerCase();
  const nameOk = useCallback((p: Person) => !q || p.name.toLowerCase().includes(q), [q]);

  const leadership = useMemo(
    () =>
      domain === "all" && (role === "all" || coreTitles.includes(role as RoleTitle))
        ? core.filter((p) => nameOk(p) && (role === "all" || coreTitle(p) === role))
        : [],
    [core, domain, role, nameOk],
  );

  const groups = useMemo(
    () =>
      initialDomains
        .filter((d) => domain === "all" || domain === d.slug)
        .map((d) => ({
          domain: d,
          people: initialPeople
            .filter((p) => !isFaculty(p) && personDomains(p).includes(d.slug) && nameOk(p) && (role === "all" || domainRole(p, d.slug) === role))
            .sort((a, b) => (domainRole(a, d.slug) === "Domain Lead" ? -1 : 0) - (domainRole(b, d.slug) === "Domain Lead" ? -1 : 0) || a.name.localeCompare(b.name)),
        }))
        .filter((g) => g.people.length),
    [initialDomains, initialPeople, domain, role, nameOk],
  );

  const total = new Set([...leadership, ...groups.flatMap((g) => g.people)].map((p) => p.id)).size;
  const filtered = Boolean(q) || domain !== "all" || role !== "all";

  function reset() {
    setQuery("");
    setDomain("all");
    setRole("all");
  }

  return (
    <>
      <div className="relative z-30 border-y hairline bg-ink/80 backdrop-blur-xl lg:sticky lg:top-18">
        <div className="mx-auto max-w-7xl px-5 py-4 sm:px-8">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <label className="relative block lg:w-72">
              <span className="sr-only">Search members by name</span>
              <Search className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-mist" size={17} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name"
                className="w-full rounded-full border hairline bg-panel/80 py-2.5 pr-4 pl-10 text-[0.95rem] placeholder:text-mist/70 focus:border-sun focus:outline-none"
              />
            </label>
            <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1" role="group" aria-label="Filter by domain">
              {[{ slug: "all", name: "All domains" }, ...initialDomains].map((d) => (
                <button
                  key={d.slug}
                  onClick={() => setDomain(d.slug as DomainFilter)}
                  aria-pressed={domain === d.slug}
                  className={`relative shrink-0 rounded-full px-3.5 py-2 text-sm transition-colors ${domain === d.slug ? "text-ink" : "text-mist hover:text-white"}`}
                >
                  {domain === d.slug && <motion.span layoutId="dom-pill" className="absolute inset-0 -z-10 rounded-full bg-sun" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                  {d.name}
                </button>
              ))}
            </div>
            <label className="lg:ml-auto">
              <span className="sr-only">Filter by role</span>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as RoleFilter)}
                className="w-full rounded-full border hairline bg-panel/80 px-4 py-2.5 text-[0.95rem] focus:border-sun focus:outline-none lg:w-auto"
              >
                <option value="all">All roles</option>
                {teamRoles.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="mt-3 text-sm text-mist" aria-live="polite">
            {total} {total === 1 ? "member" : "members"}
            {filtered && (
              <>
                {" "}
                match.{" "}
                <button onClick={reset} className="text-sun underline-offset-4 hover:underline">
                  Clear filters
                </button>
              </>
            )}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <AnimatePresence mode="popLayout" initial={false}>
          {leadership.length > 0 && (
            <motion.section key="leadership" aria-labelledby="leadership-h" className="pt-16" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <h2 id="leadership-h" className="font-display text-3xl sm:text-4xl">
                Leadership
              </h2>
              <p className="mt-3 max-w-2xl text-mist">{coreCommitteeNote}</p>
              <ul className="mx-auto mt-10 grid max-w-5xl gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {leadership.map((p) => (
                  <li key={p.id} className="mx-auto w-full max-w-[320px]">
                    <PortraitCard person={p} designation={coreTitle(p)} onOpen={onOpen} featured />
                  </li>
                ))}
              </ul>
            </motion.section>
          )}

          {groups.map(({ domain: d, people: list }) => (
            <motion.section
              key={d.slug}
              id={d.slug}
              aria-labelledby={`${d.slug}-h`}
              className="scroll-mt-40 pt-20"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="flex flex-wrap items-end justify-between gap-4 border-b hairline pb-5">
                <div className="max-w-2xl">
                  <h2 id={`${d.slug}-h`} className="font-display text-2xl sm:text-3xl">
                    {d.name}
                  </h2>
                  <p className="mt-3 text-mist">{d.description}</p>
                </div>
                <span className="text-sm text-mist">
                  {list.length} {list.length === 1 ? "member" : "members"}
                </span>
              </div>
              <ul className="mt-8 grid grid-cols-1 gap-x-3 gap-y-6 min-[360px]:grid-cols-2 sm:gap-x-5 sm:gap-y-7 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {list.map((p) => (
                  <li key={`${d.slug}-${p.id}`} className="mx-auto w-full max-w-[300px]">
                    <PortraitCard person={p} designation={domainRole(p, d.slug)} onOpen={onOpen} />
                  </li>
                ))}
              </ul>
            </motion.section>
          ))}
        </AnimatePresence>

        {total === 0 && (
          <div className="mt-16 rounded-3xl border border-dashed border-white/15 px-6 py-16 text-center">
            <p className="font-display text-xl">No members match these filters</p>
            <p className="mt-2 text-mist">Try a shorter name, another domain or another role.</p>
            <button onClick={reset} className="mt-6 rounded-full bg-white px-5 py-2.5 font-medium text-ink hover:bg-sun">
              Clear filters
            </button>
          </div>
        )}
      </div>

      <MemberModal person={open} onClose={onClose} domains={initialDomains} departmentNames={departmentNames} />
    </>
  );
}
