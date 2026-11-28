import Image from "next/image";
import type { Person } from "@/data/types";

const hues = ["#ffb000", "#b37400", "#ffd000", "#e09b00", "#ffc533"];

function hash(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

export function initials(name: string) {
  const parts = name.split(" ").filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

/** Photo when provided; otherwise a monogram that is clearly a stand-in. */
export default function Avatar({ person, size = 64, className = "" }: { person: Person; size?: number; className?: string }) {
  if (person.photo) {
    return (
      <Image
        src={person.photo}
        alt={`Photo of ${person.name}`}
        width={size}
        height={size}
        loading="lazy"
        className={`rounded-2xl object-cover ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }
  const h = hash(person.id);
  const a = hues[h % hues.length];
  const b = hues[(h >> 3) % hues.length];
  return (
    <div
      role="img"
      aria-label={`${person.name} — photo not provided yet`}
      title="Photo not provided yet"
      className={`font-display relative grid shrink-0 place-items-center overflow-hidden rounded-2xl text-white ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.32, background: `linear-gradient(${(h % 180) + 90}deg, ${a}55, ${b}22), #0d0d0d` }}
    >
      <span className="relative">{initials(person.name)}</span>
      <span className="absolute inset-0 rounded-2xl border border-white/10" />
    </div>
  );
}
