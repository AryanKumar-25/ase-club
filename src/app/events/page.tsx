import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import EventsExplorer from "@/components/EventsExplorer";

export const metadata: Metadata = { title: "Events", description: "Hackathons, workshops and technical sessions run by the ASE Club at NMIT, including the I-SOLVE hackathon." };

export default function Events() {
  return (
    <>
      <PageHeader title="Events">
        <p>Hackathons, workshops and technical sessions, upcoming and past.</p>
      </PageHeader>
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <EventsExplorer />
      </div>
    </>
  );
}
