"use client";

import { useRef, type PointerEvent } from "react";
import type { Person } from "@/data/types";
import { initials } from "./Avatar";

/** Metallic gold gradient used for the frame of every portrait card. */
const GOLD =
  "linear-gradient(135deg, #6b4e0e 0%, #f8e08e 16%, #b8860b 32%, #fff3b0 48%, #a87908 62%, #f5d76e 80%, #5c430c 100%)";

function Rivet({ className }: { className: string }) {
  return (
    <span
      aria-hidden
      className={`absolute z-20 size-[7px] rounded-full shadow-[0_1px_2px_rgb(0_0_0/0.7)] ${className}`}
      style={{ background: "radial-gradient(circle at 35% 30%, #fff6c9, #c9971c 55%, #4a3508)" }}
    />
  );
}

/**
 * The photo area: the member's photograph in grayscale, or their initials
 * until a photograph is uploaded. Same dimensions either way.
 */
export function PortraitPhoto({ person, large = false }: { person: Person; large?: boolean }) {
  const ini = initials(person.name);
  return (
    <div className="relative h-full w-full overflow-hidden">
      <span
        aria-hidden
        className={`font-display pointer-events-none absolute inset-0 grid place-items-center leading-none font-semibold text-sun/[0.07] select-none ${
          large ? "text-[9rem]" : "text-[clamp(4.5rem,11vw,7rem)]"
        }`}
      >
        {ini}
      </span>
      {person.photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={person.photo}
          alt={`Photo of ${person.name}`}
          loading="lazy"
          className="relative h-full w-full object-cover object-top grayscale contrast-[1.08] transition duration-500 group-hover:contrast-[1.15]"
        />
      ) : (
        <div role="img" aria-label={`${person.name}, photo not uploaded yet`} className="relative grid h-full w-full place-items-center">
          <span
            className={`font-display grid place-items-center rounded-full border border-sun/35 bg-[radial-gradient(circle_at_50%_35%,rgb(255_208_0/0.14),transparent_70%)] text-sun/85 ${
              large ? "size-28 text-4xl" : "size-[46%] text-[clamp(1.2rem,3vw,1.9rem)]"
            }`}
          >
            {ini}
          </span>
        </div>
      )}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/70 to-transparent" />
    </div>
  );
}

/** Small gold-framed portrait for the profile view. */
export function PortraitFrame({ person, className = "" }: { person: Person; className?: string }) {
  return (
    <div className={`relative rounded-[14px] p-[3px] shadow-[0_0_40px_-8px_rgb(255_200_0/0.45)] ${className}`} style={{ background: GOLD }}>
      <Rivet className="top-1.5 left-1.5" />
      <Rivet className="top-1.5 right-1.5" />
      <Rivet className="bottom-1.5 left-1.5" />
      <Rivet className="right-1.5 bottom-1.5" />
      <div className="aspect-[3/4] overflow-hidden rounded-[11px] bg-[#0b0b0b]">
        <PortraitPhoto person={person} large />
      </div>
    </div>
  );
}

/**
 * Overlapping metallic-gold portrait card: a front card with photo, name,
 * designation, department and year, and a slightly rotated card behind it.
 * Lifts and tilts toward the pointer on hover; the rear card shifts for depth.
 */
export default function PortraitCard({
  person,
  designation,
  onOpen,
  featured = false,
}: {
  person: Person;
  designation: string;
  onOpen: (p: Person) => void;
  featured?: boolean;
}) {
  const ref = useRef<HTMLButtonElement>(null);

  function onMove(e: PointerEvent<HTMLButtonElement>) {
    if (e.pointerType !== "mouse") return;
    const el = ref.current!;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--ry", `${x * 12}deg`);
    el.style.setProperty("--rx", `${-y * 10}deg`);
    el.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
    el.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
  }
  function onLeave() {
    const el = ref.current!;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  }

  const meta = [person.department, person.year ? `Year ${person.year}` : null].filter(Boolean).join(", ");

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => onOpen(person)}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      aria-haspopup="dialog"
      aria-label={`${person.name}, ${designation}. View profile`}
      className="portrait-card group relative block w-full text-left [perspective:1000px] focus-visible:outline-none"
    >
      {/* rear card */}
      <span aria-hidden className="portrait-rear absolute inset-0 rounded-[16px] p-[2px] opacity-70" style={{ background: GOLD }}>
        <span className="block h-full w-full rounded-[14px] bg-[#0a0a0a]" />
      </span>

      {/* front card */}
      <span className="portrait-front relative block rounded-[16px] p-[3px]" style={{ background: GOLD }}>
        <Rivet className="top-2 left-2" />
        <Rivet className="top-2 right-2" />
        <Rivet className="bottom-2 left-2" />
        <Rivet className="right-2 bottom-2" />
        <span className="relative flex flex-col overflow-hidden rounded-[13px] bg-[rgb(10_10_10/0.88)] backdrop-blur-sm">
          {/* moving sheen that follows the pointer */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
            style={{ background: "radial-gradient(260px circle at var(--gx,50%) var(--gy,0%), rgb(255 220 120 / 0.14), transparent 60%)" }}
          />
          <span className={`block ${featured ? "aspect-[4/4.2]" : "aspect-[4/4.4]"}`}>
            <PortraitPhoto person={person} />
          </span>
          <span className="relative block border-t border-sun/25 bg-black/85 px-3 pt-2.5 pb-3 sm:px-4 sm:pt-3 sm:pb-3.5">
            <span className={`block leading-snug font-medium text-white ${featured ? "text-lg" : "text-sm sm:text-[0.95rem]"}`}>{person.name}</span>
            <span className={`mt-0.5 block text-sun ${featured ? "text-[0.95rem]" : "text-sm"}`}>{designation}</span>
            <span className="mt-1 block text-[13px] text-mist">{meta || "Details not provided"}</span>
          </span>
        </span>
      </span>
    </button>
  );
}
