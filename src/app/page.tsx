import Link from "next/link";
import { BookOpen, Compass, Users, Rocket } from "lucide-react";
import { site } from "@/data/site";
import { domains } from "@/data/domains";
import { events } from "@/data/events";
import { departmentCount, studentCount } from "@/data/team";
import HeroVisual from "@/components/HeroVisual";
import Counter from "@/components/Counter";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import FeaturedTeam from "@/components/FeaturedTeam";
import { EventCard } from "@/components/EventsExplorer";

// "What we do" is drawn from the club's stated objectives (content document, 2.4).
const pillars = [
  { icon: BookOpen, title: "Hands-on learning", text: site.objectives[0] },
  { icon: Compass, title: "Room to explore", text: site.objectives[1] },
  { icon: Users, title: "Teamwork and innovation", text: site.objectives[2] },
  { icon: Rocket, title: "Leadership", text: site.objectives[3] },
];

const wrap = "mx-auto max-w-7xl px-5 sm:px-8";

export default function Home() {
  const realEvents = events.filter((e) => !e.placeholder);
  return (
    <>
      {/* Hero */}
      <section className={`${wrap} relative grid items-center gap-6 pt-32 pb-12 lg:min-h-[100svh] lg:pt-28 lg:pb-16 lg:grid-cols-[1.1fr_1fr]`}>
        <div className="relative z-10">
          <Reveal>
            <p className="text-mist">
              {site.name} Club, NMIT Bengaluru
            </p>
          </Reveal>
          <h1 className="font-display slash-text mt-5 text-[clamp(2.9rem,8vw,6.4rem)] leading-[0.95] font-semibold tracking-[-0.035em]">
            Building
            <br />
            Beyond Code.
          </h1>
          <Reveal delay={0.15}>
            <p className="mt-7 max-w-md text-lg text-paper/80 sm:text-xl">{site.subtitle}</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href="#about" className="rounded-full bg-white px-6 py-3.5 font-medium text-ink shadow-[0_0_40px_-8px_rgb(255_208_0/0.6)] transition hover:bg-sun">
                Explore the club
              </a>
              <Link href="/team/" className="rounded-full border hairline px-6 py-3.5 font-medium transition hover:border-white/40">
                Meet the team
              </Link>
            </div>
          </Reveal>
        </div>
        <div className="relative mx-auto w-full max-w-[280px] sm:max-w-[420px] lg:max-w-none">
          <HeroVisual />
        </div>
      </section>

      {/* Stats */}
      <section aria-label="Club in numbers" className="border-y hairline bg-ink/40 backdrop-blur-sm">
        <dl className={`${wrap} grid grid-cols-2 sm:grid-cols-4`}>
          {[
            { n: studentCount, label: "Students on the team" },
            { n: domains.length, label: "Domains" },
            { n: departmentCount, label: "Departments represented" },
            { n: realEvents.length, label: realEvents.length === 1 ? "Flagship hackathon" : "Events" },
          ].map((s, i) => (
            <div key={s.label} className="border-l hairline py-8 pl-6 first:border-l-0 first:pl-0 max-sm:[&:nth-child(3)]:border-l-0 max-sm:[&:nth-child(3)]:pl-0 sm:py-10 sm:pl-8">
              <dd className="font-display text-4xl font-medium sm:text-5xl">
                <Counter to={s.n} />
              </dd>
              <dt className="mt-2 text-sm text-mist">{s.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      {/* About */}
      <section id="about" className={`${wrap} pt-32`}>
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr]">
          <SectionHeading title="A student community for people who build">{site.introduction}</SectionHeading>
          <div className="grid gap-4 self-end">
            <Reveal delay={0.1}>
              <div className="border-l-2 border-sun pl-6">
                <h3 className="text-sm text-mist">Vision</h3>
                <p className="mt-2 text-xl leading-relaxed">{site.vision}</p>
              </div>
            </Reveal>
            <Reveal delay={0.2}>
              <div className="mt-6 border-l-2 border-ochre pl-6">
                <h3 className="text-sm text-mist">Mission</h3>
                <p className="mt-2 text-xl leading-relaxed">{site.mission}</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* What we do */}
      <section className={`${wrap} pt-32`} aria-labelledby="what">
        <SectionHeading id="what" title="What we do" />
        <ul className="mt-12 grid border-t hairline sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map(({ icon: I, title, text }, i) => (
            <li key={title} className={`border-b hairline py-8 sm:px-6 ${i ? "lg:border-l" : ""} ${i % 2 ? "sm:border-l" : ""} ${i === 0 ? "sm:pl-0" : ""}`}>
              <Reveal delay={i * 0.08}>
                <I className="text-sun" size={24} strokeWidth={1.6} />
                <h3 className="font-display mt-5 text-lg">{title}</h3>
                <p className="mt-2 text-mist">{text}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      {/* Events */}
      <section className={`${wrap} pt-32`} aria-labelledby="events-h">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading id="events-h" title="Events and activities" />
          <Link href="/events/" className="rounded-full border hairline px-5 py-2.5 text-sm hover:border-sun hover:text-sun">
            All events
          </Link>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {events.slice(0, 2).map((e) => (
            <EventCard key={e.id} e={e} />
          ))}
        </div>
      </section>

      {/* Gallery */}
      <section className={`${wrap} pt-32`} aria-labelledby="gallery-h">
        <Reveal>
          <Link
            href="/gallery/"
            className="group relative flex flex-col gap-6 overflow-hidden rounded-[2rem] border hairline px-7 py-12 transition hover:border-sun/50 sm:flex-row sm:items-center sm:justify-between sm:px-12"
          >
            <span className="grid-floor pointer-events-none absolute inset-0 -z-10" aria-hidden />
            <span>
              <h2 id="gallery-h" className="font-display text-3xl sm:text-4xl">
                Gallery
              </h2>
              <span className="mt-3 block max-w-md text-mist">Photos from ASE hackathons, workshops and technical sessions.</span>
            </span>
            <span className="shrink-0 rounded-full bg-sun px-6 py-3.5 font-medium text-ink transition group-hover:bg-white">Open the gallery</span>
          </Link>
        </Reveal>
      </section>

      {/* Team */}
      <section className={`${wrap} pt-32`} aria-labelledby="team-h">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading id="team-h" title="The people running ASE">
            {site.coreCommitteeNote}
          </SectionHeading>
          <Link href="/team/" className="rounded-full border hairline px-5 py-2.5 text-sm hover:border-sun hover:text-sun">
            Meet all {studentCount} members
          </Link>
        </div>
        <div className="mt-12">
          <FeaturedTeam />
        </div>
      </section>

      {/* Join */}
      <section className={`${wrap} pt-32`}>
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] border hairline px-7 py-16 sm:px-14 sm:py-20">
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_0%,rgb(255_176_0/0.35),transparent_55%),radial-gradient(ellipse_at_0%_100%,rgb(179_116_0/0.3),transparent_55%)]" aria-hidden />
            <div className="grid-floor absolute inset-0 -z-10" aria-hidden />
            <h2 className="font-display max-w-2xl text-3xl leading-tight font-medium sm:text-5xl">Want to build with us?</h2>
            <p className="mt-5 max-w-lg text-lg text-paper/80">Pick a domain, tell us a little about yourself, and the core committee will get in touch.</p>
            <Link href="/join/" className="mt-9 inline-block rounded-full bg-white px-6 py-3.5 font-medium text-ink transition hover:bg-sun">
              Apply to join
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
