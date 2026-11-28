"use client";

import { useCallback, useState } from "react";
import type { Person } from "@/data/types";
import { core, faculty, roleLabel } from "@/data/team";
import Avatar from "./Avatar";
import TiltCard from "./TiltCard";
import MemberModal from "./MemberModal";

export default function FeaturedTeam() {
  const [open, setOpen] = useState<Person | null>(null);
  const onClose = useCallback(() => setOpen(null), []);
  const featured = [...core, ...faculty];
  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {featured.map((p) => (
          <TiltCard as="li" key={p.id} className="rounded-3xl">
            <button onClick={() => setOpen(p)} aria-haspopup="dialog" className="flex w-full flex-col items-start rounded-3xl p-6 text-left">
              <Avatar person={p} size={72} />
              <span className="font-display mt-6 block text-lg leading-snug">{p.name}</span>
              <span className="mt-1 block text-sm text-sun">{roleLabel(p)}</span>
              <span className="mt-1 block text-sm text-mist">{p.department}{p.year ? `, Year ${p.year}` : ""}</span>
            </button>
          </TiltCard>
        ))}
      </ul>
      <MemberModal person={open} onClose={onClose} />
    </>
  );
}
