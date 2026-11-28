"use client";

import { useCallback, useState } from "react";
import type { Domain, Person } from "@/data/types";
import { core as staticCore, faculty as staticFaculty, roleLabel } from "@/data/team";
import { domains as staticDomains } from "@/data/domains";
import { departmentNames as staticDepartmentNames } from "@/data/site";
import Avatar from "./Avatar";
import TiltCard from "./TiltCard";
import MemberModal from "./MemberModal";

export default function FeaturedTeam({
  featured = [...staticCore, ...staticFaculty],
  domains = staticDomains,
  departmentNames = staticDepartmentNames,
}: {
  featured?: Person[];
  domains?: Domain[];
  departmentNames?: Record<string, string>;
}) {
  const [open, setOpen] = useState<Person | null>(null);
  const onClose = useCallback(() => setOpen(null), []);
  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {featured.map((p) => (
          <TiltCard as="li" key={p.id} className="rounded-3xl">
            <button onClick={() => setOpen(p)} aria-haspopup="dialog" className="flex w-full flex-col items-start rounded-3xl p-6 text-left">
              <Avatar person={p} size={72} />
              <span className="font-display mt-6 block text-lg leading-snug">{p.name}</span>
              <span className="mt-1 block text-sm text-sun">{roleLabel(p, domains)}</span>
              <span className="mt-1 block text-sm text-mist">
                {p.department}
                {p.year ? `, Year ${p.year}` : ""}
              </span>
            </button>
          </TiltCard>
        ))}
      </ul>
      <MemberModal person={open} onClose={onClose} domains={domains} departmentNames={departmentNames} />
    </>
  );
}
