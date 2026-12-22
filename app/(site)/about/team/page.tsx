import type { Metadata } from "next";
import Image from "next/image";
import { UserRound } from "lucide-react";
import type { TeamGroup } from "@prisma/client";
import { getActiveTeamMembers } from "@/lib/data";
import { EmptyState, PageHero } from "@/components/site/primitives";
import { cn } from "@/lib/utils";
import home from "@/components/site/home/home.module.css";
import css from "@/components/site/pages.module.css";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Our Team",
  description: "Board of Directors, Management Team and Technical Team of UMKHL Pvt. Ltd., developer of the 50 MW Mewa Khola Hydroelectric Project.",
};

const GROUPS: { group: TeamGroup; id: string; title: string; description: string }[] = [
  {
    group: "BOARD",
    id: "board",
    title: "Board of Directors",
    description: "Direct fiduciary, operational and hydraulic governance accountable to equity partners, syndication lenders and the Nepal Electricity Authority.",
  },
  {
    group: "MANAGEMENT",
    id: "management",
    title: "Management Team",
    description: "Leadership responsible for finance, contracts, compliance and stakeholder relations across the life of the project.",
  },
  {
    group: "TECHNICAL",
    id: "technical",
    title: "Technical Team",
    description: "Engineers and specialists delivering the civil, hydro-mechanical and electrical works on site in Taplejung.",
  },
];

export default async function TeamPage() {
  const members = await getActiveTeamMembers();
  const sections = GROUPS.map((g) => ({ ...g, members: members.filter((m) => m.group === g.group) })).filter((g) => g.members.length);

  return (
    <>
      <PageHero
        title="The people behind Mewa Khola"
        description="Governance, management and engineering expertise working together to deliver Nepal's clean energy future."
        crumbs={[{ label: "About", href: "/about" }, { label: "Our Team" }]}
        scene="village"
      />

      {sections.length === 0 && (
        <section className={css.section}>
          <div className="container-x">
            <EmptyState title="Profiles coming soon" description="Profiles of our team will be published here shortly." />
          </div>
        </section>
      )}

      {sections.map((s, i) => (
        <section key={s.id} id={s.id} className={cn(css.section, i % 2 === 1 && css.mist)} aria-labelledby={`${s.id}-heading`}>
          <div className={cn("container-x", css.split, css.splitTeam)}>
            <div className={css.teamIntro}>
              <h2 id={`${s.id}-heading`} className={home.h2}>{s.title}</h2>
              <p>{s.description}</p>
            </div>
            <ul className={css.people}>
              {s.members.map((m) => (
                <li key={m.id} className={css.person}>
                  <div className={css.portrait}>
                    {m.photoUrl ? (
                      <Image src={m.photoUrl} alt="" fill sizes="104px" className="object-cover object-top" />
                    ) : (
                      <UserRound className="size-12 text-navy-900/40" strokeWidth={1} aria-hidden="true" />
                    )}
                  </div>
                  <div>
                    <h3>{m.name}</h3>
                    <p className={css.role}>{m.designation}</p>
                    {m.bio && <p className={css.bio}>{m.bio}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}
    </>
  );
}
