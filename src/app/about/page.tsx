import type { Metadata } from "next";
import { site } from "@/data/site";
import { faculty } from "@/data/team";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";
import Avatar from "@/components/Avatar";

export const metadata: Metadata = { title: "About", description: site.introduction };

export default function About() {
  return (
    <>
      <PageHeader title="About ASE">
        <p>{site.introduction}</p>
      </PageHeader>
      <div className="mx-auto grid max-w-7xl gap-20 px-5 sm:px-8">
        <section className="grid gap-10 md:grid-cols-2">
          <Reveal>
            <div className="glass h-full rounded-3xl p-8 sm:p-10">
              <h2 className="text-mist">Vision</h2>
              <p className="font-display mt-4 text-2xl leading-snug">{site.vision}</p>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="glass h-full rounded-3xl p-8 sm:p-10">
              <h2 className="text-mist">Mission</h2>
              <p className="font-display mt-4 text-2xl leading-snug">{site.mission}</p>
            </div>
          </Reveal>
        </section>

        <section aria-labelledby="objectives">
          <h2 id="objectives" className="font-display text-3xl">
            Objectives
          </h2>
          <ul className="mt-8 grid gap-px overflow-hidden rounded-3xl border hairline bg-white/5 sm:grid-cols-2">
            {site.objectives.map((o) => (
              <li key={o} className="bg-ink/80 p-7 text-lg">
                {o}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="faculty">
          <h2 id="faculty" className="font-display text-3xl">
            Faculty coordinator
          </h2>
          {faculty.map((p) => (
            <div key={p.id} className="mt-8 flex items-center gap-6">
              <Avatar person={p} size={88} />
              <div>
                <p className="font-display text-xl">{p.name}</p>
                <p className="text-mist">{p.designation}</p>
              </div>
            </div>
          ))}
        </section>

        <section aria-labelledby="achievements">
          <h2 id="achievements" className="font-display text-3xl">
            Achievements
          </h2>
          <div className="mt-8 rounded-3xl border border-dashed border-white/15 p-8 text-mist">
            Club and member achievements will be listed here once the committee shares them (content document, section 8).
          </div>
        </section>
      </div>
    </>
  );
}
