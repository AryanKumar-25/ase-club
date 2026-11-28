import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import TeamExplorer from "@/components/TeamExplorer";
import { studentCount } from "@/data/team";
import { domains } from "@/data/domains";

export const metadata: Metadata = { title: "Team", description: "Meet the core committee, domain leads and members of the ASE Club at NMIT." };

export default function Team() {
  return (
    <>
      <PageHeader title="The team">
        <p>
          {studentCount} students across {domains.length} domains. Search by name, filter by domain or role, and select anyone to see their profile.
        </p>
      </PageHeader>
      <TeamExplorer />
    </>
  );
}
