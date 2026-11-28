"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Globe, Mail, X } from "lucide-react";
import { Github, Instagram, Linkedin } from "./BrandIcons";
import { useEffect, useRef } from "react";
import type { Domain, Person } from "@/data/types";
import { domains as staticDomains } from "@/data/domains";
import { departmentNames as staticDepartmentNames } from "@/data/site";
import { personDomains, roleLabel } from "@/data/team";
import { PortraitFrame } from "./PortraitCard";

const icons = { linkedin: Linkedin, github: Github, instagram: Instagram, website: Globe, email: Mail };
const labels = { linkedin: "LinkedIn", github: "GitHub", instagram: "Instagram", website: "Website", email: "Email" };

export default function MemberModal({
  person,
  onClose,
  domains = staticDomains,
  departmentNames = staticDepartmentNames,
}: {
  person: Person | null;
  onClose: () => void;
  domains?: Domain[];
  departmentNames?: Record<string, string>;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!person) return;
    lastFocus.current = document.activeElement as HTMLElement;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => closeRef.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      lastFocus.current?.focus();
    };
  }, [person, onClose]);

  const links = person?.links ? (Object.entries(person.links).filter(([, v]) => v) as [keyof typeof icons, string][]) : [];
  const domainName = (slug: string) => domains.find((d) => d.slug === slug)?.name ?? slug;

  return (
    <AnimatePresence>
      {person && (
        <motion.div
          className="fixed inset-0 z-[80] grid place-items-end bg-ink/70 backdrop-blur-sm sm:place-items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="member-name"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 40, rotateX: 8 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, y: 30 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            className="relative w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-t-3xl border border-sun/20 bg-panel p-7 shadow-[0_40px_120px_-20px_rgb(255_176_0/0.35)] sm:rounded-3xl sm:p-9"
          >
            <button
              ref={closeRef}
              onClick={onClose}
              className="absolute top-5 right-5 grid size-9 place-items-center rounded-full border hairline text-mist hover:text-white"
              aria-label="Close profile"
            >
              <X size={16} />
            </button>
            <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:items-end sm:text-left">
              <PortraitFrame person={person} className="w-40 shrink-0" />
              <div className="pb-1">
                <h2 id="member-name" className="font-display text-2xl leading-tight">
                  {person.name}
                </h2>
                <p className="mt-1.5 text-sun">{roleLabel(person, domains)}</p>
              </div>
            </div>

            <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-4 border-t hairline pt-6 text-[0.95rem]">
              {person.designation && (
                <div className="col-span-2">
                  <dt className="text-sm text-mist">Designation</dt>
                  <dd>{person.designation}</dd>
                </div>
              )}
              <div>
                <dt className="text-sm text-mist">Department</dt>
                <dd>{person.department ? departmentNames[person.department] ?? person.department : <span className="text-mist italic">Not provided</span>}</dd>
              </div>
              {!person.designation && (
                <div>
                  <dt className="text-sm text-mist">Year</dt>
                  <dd>{person.year ? `Year ${person.year}` : <span className="text-mist italic">Not provided</span>}</dd>
                </div>
              )}
              {personDomains(person).length > 0 && (
                <div className="col-span-2">
                  <dt className="text-sm text-mist">Domain</dt>
                  <dd>{personDomains(person).map(domainName).join(", ")}</dd>
                </div>
              )}
            </dl>

            {person.bio && (
              <div className="mt-6 border-t hairline pt-6">
                <h3 className="text-sm text-mist">About</h3>
                <p className="mt-1.5">{person.bio}</p>
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-2">
              {links.length ? (
                links.map(([k, v]) => {
                  const Icon = icons[k];
                  return (
                    <a
                      key={k}
                      href={k === "email" ? `mailto:${v}` : v}
                      target={k === "email" ? undefined : "_blank"}
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border hairline px-4 py-2 text-sm hover:border-sun hover:text-sun"
                    >
                      <Icon size={15} /> {labels[k]}
                    </a>
                  );
                })
              ) : (
                <p className="text-sm text-mist italic">Social profile links not added yet.</p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
