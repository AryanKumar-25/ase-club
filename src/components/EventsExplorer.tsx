"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, ExternalLink, MapPin, Trophy, Users } from "lucide-react";
import { events as staticEvents } from "@/data/events";
import type { ClubEvent, EventWinner } from "@/data/types";
import TiltCard from "./TiltCard";

type When = "all" | "upcoming" | "past" | "tbc";
const types = ["All types", "Hackathon", "Workshop", "Technical session", "Other"] as const;

export function eventStatus(e: ClubEvent): Exclude<When, "all"> {
  if (!e.date) return "tbc";
  const end = new Date((e.endDate ?? e.date) + "T23:59:59");
  return end.getTime() >= Date.now() ? "upcoming" : "past";
}

function formatDate(e: ClubEvent) {
  if (!e.date) return "Date to be confirmed";
  const f = (s: string) => new Date(s + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  return e.endDate ? `${f(e.date)} to ${f(e.endDate)}` : f(e.date);
}

const statusLabel = { upcoming: "Upcoming", past: "Previous", tbc: "Date to be confirmed" };

export function EventCard({ e }: { e: ClubEvent }) {
  const s = eventStatus(e);
  return (
    <TiltCard as="article" className="flex h-full flex-col overflow-hidden rounded-3xl" max={5}>
      <div className="relative aspect-[16/8] overflow-hidden border-b hairline bg-panel-2">
        {e.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={e.image} alt="" loading="lazy" className="size-full object-cover" />
        ) : (
          <div className="grid-floor absolute inset-0 grid place-items-center [mask-image:none]">
            <span className="font-display px-6 text-center text-2xl text-white/25">{e.placeholder ? "Event photo" : e.title}</span>
          </div>
        )}
        <div className="absolute top-4 left-4 flex flex-wrap gap-2">
          <span className="rounded-full bg-ink/80 px-3 py-1 text-xs text-paper backdrop-blur">{e.type}</span>
          <span className={`rounded-full px-3 py-1 text-xs backdrop-blur ${s === "upcoming" ? "bg-sun text-ink" : "bg-ink/80 text-mist"}`}>{statusLabel[s]}</span>
          {e.placeholder && <span className="rounded-full border border-amber-300/50 bg-amber-300/10 px-3 py-1 text-xs text-amber-200">Placeholder</span>}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-xl leading-snug">{e.title}</h3>
        <p className="mt-3 text-mist">{e.description}</p>
        <dl className="mt-5 space-y-2 text-sm">
          <div className="flex items-center gap-2.5">
            <dt className="sr-only">Date</dt>
            <CalendarDays size={15} className="text-sun" />
            <dd>{formatDate(e)}</dd>
          </div>
          <div className="flex items-center gap-2.5">
            <dt className="sr-only">Venue</dt>
            <MapPin size={15} className="text-sun" />
            <dd className={e.venue ? "" : "text-mist"}>{e.venue ?? "Venue to be confirmed"}</dd>
          </div>
          {e.participants && (
            <div className="flex items-center gap-2.5">
              <dt className="sr-only">Participants</dt>
              <Users size={15} className="text-sun" />
              <dd>{e.participants}</dd>
            </div>
          )}
        </dl>
        {e.keyActivities?.length ? (
          <ul className="mt-4 list-inside list-disc text-sm text-mist">
            {e.keyActivities.map((k) => (
              <li key={k}>{k}</li>
            ))}
          </ul>
        ) : null}
        {e.outcome && <p className="mt-4 text-sm text-paper/90">Outcome: {e.outcome}</p>}
        <div className="mt-auto flex flex-wrap gap-2 pt-6">
          {e.registrationUrl && s !== "past" && (
            <a href={e.registrationUrl} target="_blank" rel="noopener noreferrer" className="rounded-full bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-sun">
              Register
            </a>
          )}
          {e.reportUrl && (
            <a href={e.reportUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border hairline px-4 py-2 text-sm hover:text-sun">
              Event report <ExternalLink size={13} />
            </a>
          )}
          {e.photosUrl && (
            <a href={e.photosUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border hairline px-4 py-2 text-sm hover:text-sun">
              Photos <ExternalLink size={13} />
            </a>
          )}
          {!e.registrationUrl && !e.reportUrl && !e.photosUrl && <span className="text-sm text-mist italic">Registration and report links will appear here.</span>}
        </div>
      </div>
    </TiltCard>
  );
}

export default function EventsExplorer({
  initialEvents = staticEvents,
  initialWinners = [],
}: {
  initialEvents?: ClubEvent[];
  initialWinners?: EventWinner[];
}) {
  const [when, setWhen] = useState<When>("all");
  const [type, setType] = useState<(typeof types)[number]>("All types");

  const list = useMemo(
    () =>
      initialEvents
        .filter((e) => (when === "all" || eventStatus(e) === when) && (type === "All types" || e.type === type))
        .sort((a, b) => (b.date ?? "9999").localeCompare(a.date ?? "9999")),
    [initialEvents, when, type],
  );

  return (
    <div>
      <div className="flex flex-col gap-3 border-y hairline py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by date">
          {(
            [
              ["all", "All events"],
              ["upcoming", "Upcoming"],
              ["past", "Previous"],
              ["tbc", "Date to be confirmed"],
            ] as [When, string][]
          ).map(([k, label]) => (
            <button
              key={k}
              onClick={() => setWhen(k)}
              aria-pressed={when === k}
              className={`relative rounded-full px-3.5 py-2 text-sm ${when === k ? "text-ink" : "text-mist hover:text-white"}`}
            >
              {when === k && <motion.span layoutId="when-pill" className="absolute inset-0 -z-10 rounded-full bg-white" />}
              {label}
            </button>
          ))}
        </div>
        <label>
          <span className="sr-only">Filter by event type</span>
          <select value={type} onChange={(e) => setType(e.target.value as (typeof types)[number])} className="rounded-full border hairline bg-panel/80 px-4 py-2.5 text-[0.95rem]">
            {types.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>
      <motion.ul layout className="mt-10 grid gap-5 md:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {list.map((e) => (
            <motion.li key={e.id} layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }}>
              <EventCard e={e} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      {list.length === 0 && (
        <div className="mt-10 rounded-3xl border border-dashed border-white/15 px-6 py-16 text-center">
          <p className="font-display text-xl">
            {when === "upcoming" ? "No upcoming events announced yet" : when === "past" ? "No previous events listed yet" : "No events match these filters"}
          </p>
          <p className="mt-2 text-mist">Follow @ase.nmit on Instagram to hear about the next one first.</p>
        </div>
      )}

      {initialWinners.length > 0 && (
        <section aria-labelledby="winners-heading" className="mt-24">
          <div className="flex items-center gap-3">
            <Trophy className="text-sun" size={24} />
            <h2 id="winners-heading" className="font-display text-3xl">
              Hackathon & Event Winners
            </h2>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {initialWinners.map((w) => {
              const eventTitle = initialEvents.find((ev) => ev.id === w.eventId)?.title ?? w.eventId;
              return (
                <div key={w.id} className="glass rounded-3xl p-6">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-sun px-3 py-1 text-xs font-medium text-ink">{w.position}</span>
                    <span className="text-xs text-mist">{eventTitle}</span>
                  </div>
                  <h3 className="font-display mt-4 text-xl">{w.team}</h3>
                  {w.project && <p className="mt-1 text-sm text-sun/90">{w.project}</p>}
                  {w.members.length > 0 && <p className="mt-3 text-sm text-mist">{w.members.join(", ")}</p>}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
