import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import JoinForm from "@/components/JoinForm";
import Reveal from "@/components/Reveal";
import { domains } from "@/data/domains";
import { site } from "@/data/site";

export const metadata: Metadata = { title: "Join us", description: "Apply to join the Advanced Software Engineering Club at NMIT." };

// Benefits restate the club's mission and objectives (content document, 2.3 and 2.4).
const reasons = [
  { title: "Learn trending technologies", text: "Workshops, technical sessions and projects that go past the syllabus." },
  { title: "Get practical experience", text: "Work on real events, real projects and the I-SOLVE hackathon." },
  { title: "Collaborate across domains", text: "Tech, design, media, research and more, working on the same goals." },
  { title: "Grow as a leader", text: "Take ownership of events and teams as you move up through the club." },
];

export default function Join() {
  return (
    <>
      <PageHeader title="Join ASE">
        <p>{site.mission}</p>
      </PageHeader>
      <div className="mx-auto grid max-w-7xl gap-16 px-5 sm:px-8 lg:grid-cols-[1fr_1.15fr]">
        <div className="space-y-14">
          <section aria-labelledby="why">
            <h2 id="why" className="font-display text-2xl">
              Why join
            </h2>
            <ul className="mt-6 space-y-6">
              {reasons.map((r, i) => (
                <Reveal key={r.title} delay={i * 0.06}>
                  <li className="border-l-2 border-white/15 pl-5 transition-colors hover:border-sun">
                    <h3 className="font-medium">{r.title}</h3>
                    <p className="mt-1 text-mist">{r.text}</p>
                  </li>
                </Reveal>
              ))}
            </ul>
          </section>
          <section aria-labelledby="domains-list">
            <h2 id="domains-list" className="font-display text-2xl">
              Where you could fit
            </h2>
            <ul className="mt-6 space-y-3">
              {domains.map((d) => (
                <li key={d.slug} className="flex gap-3">
                  <span className="w-32 shrink-0 font-medium">{d.name}</span>
                  <span className="text-mist">{d.focus}</span>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="recruit">
            <h2 id="recruit" className="font-display text-2xl">
              Recruitment
            </h2>
            <p className="mt-4 text-mist">
              {site.recruitmentNote ?? "Recruitment dates, eligibility and the selection process will be announced here and on @ase.nmit."}
            </p>
          </section>
        </div>
        <section aria-labelledby="apply" className="lg:sticky lg:top-28 lg:self-start">
          <h2 id="apply" className="font-display mb-6 text-2xl">
            Apply
          </h2>
          <JoinForm />
        </section>
      </div>
    </>
  );
}
