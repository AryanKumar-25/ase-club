import type { Metadata } from "next";
import { getPublicContent } from "@/lib/db";
import { computeTeamGroups } from "@/data/team";
import PageHeader from "@/components/PageHeader";
import TeamExplorer from "@/components/TeamExplorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Team",
  description: "Meet the core committee, domain leads and members of the ASE Club at NMIT.",
};

export default async function Team() {
  const { site, domains, people } = await getPublicContent();
  const { studentCount } = computeTeamGroups(people);
  return (
    <>
      <PageHeader title="The team">
        <p>
          {studentCount} students across {domains.length} domains. Search by name, filter by domain or role, and select anyone to see their profile.
        </p>
      </PageHeader>
      <TeamExplorer
        initialPeople={people}
        initialDomains={domains}
        coreCommitteeNote={site.coreCommitteeNote}
        departmentNames={site.departmentNames}
      />
    </>
  );
}
