import type { Metadata } from "next";
import Image from "next/image";
import { UserRound, Users } from "lucide-react";
import type { TeamGroup } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { EmptyState, PageHero } from "@/components/site/primitives";
import { Reveal } from "@/components/site/Reveal";
import { cn } from "@/lib/utils";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Our Team",
  description: "Board of Directors, Management Team and Technical Team of UMKHL Pvt. Ltd., developer of the 50 MW Mewa Khola Hydroelectric Project.",
};

const GROUPS: { group: TeamGroup; id: string; eyebrow: string; title: string; description: string }[] = [
  {
    group: "BOARD",
    id: "board",
    eyebrow: "Governance directorate",
    title: "Board of Directors",
    description: "Direct fiduciary, operational and hydraulic governance accountable to equity partners, syndication lenders and the Nepal Electricity Authority.",
  },
  {
    group: "MANAGEMENT",
    id: "management",
    eyebrow: "Executive management",
    title: "Management Team",
    description: "Leadership responsible for finance, contracts, compliance and stakeholder relations across the life of the project.",
  },
  {
    group: "TECHNICAL",
    id: "technical",
    eyebrow: "Engineering & site operations",
    title: "Technical Team",
    description: "Engineers and specialists delivering the civil, hydro-mechanical and electrical works on site in Taplejung.",
  },
];

type Member = { id: string; name: string; designation: string; badge: string | null; photoUrl: string | null; bio: string | null };

export default async function TeamPage() {
  const members = await prisma.teamMember.findMany({
    where: { active: true },
    orderBy: { order: "asc" },
    select: { id: true, name: true, designation: true, badge: true, photoUrl: true, bio: true, group: true },
  });
  const sections = GROUPS.map((g) => ({ ...g, members: members.filter((m) => m.group === g.group) })).filter((g) => g.members.length);

  return (
    <>
      <PageHero
        eyebrow="Our team"
        title="The people behind Mewa Khola"
        description="Governance, management and engineering expertise working together to deliver Nepal's clean energy future."
        crumbs={[{ label: "About", href: "/about" }, { label: "Our Team" }]}
      />

      {sections.length === 0 && (
        <section className="section">
          <div className="container-x">
            <EmptyState icon={<Users className="size-5" />} title="Profiles coming soon" description="Profiles of our team will be published here shortly." />
          </div>
        </section>
      )}

      {sections.map((s, i) => (
        <section key={s.id} id={s.id} className={cn("section scroll-mt-20", i % 2 === 1 && "bg-surface")} aria-labelledby={`${s.id}-heading`}>
          <div className="container-x">
            <Reveal className="mb-8 flex flex-col gap-4 border-b border-line pb-6 md:mb-10 md:flex-row md:items-end md:justify-between md:gap-12">
              <div>
                <p className="flex items-center gap-3 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-muted">
                  <span className="text-brand">{String(i + 1).padStart(2, "0")}</span>
                  <span className="h-px w-8 bg-line" aria-hidden="true" />
                  {s.eyebrow}
                </p>
                <h2 id={`${s.id}-heading`} className="mt-3 text-2xl font-bold md:text-[2rem]">{s.title}</h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-ink">{s.description}</p>
            </Reveal>
            <ul className="grid gap-6 md:grid-cols-2">
              {s.members.map((m, j) => (
                <Reveal as="li" key={m.id} delay={(j % 2) * 80} className="h-full">
                  <MemberCard m={m} />
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      ))}
    </>
  );
}

function MemberCard({ m }: { m: Member }) {
  return (
    <article className="card card-elevated flex h-full flex-col gap-5 p-6 sm:flex-row sm:items-start md:p-8">
      <div className="relative h-[200px] w-40 shrink-0 overflow-hidden rounded-lg bg-surface">
        {m.photoUrl ? (
          <Image src={m.photoUrl} alt={m.name} fill sizes="160px" className="object-cover object-top" />
        ) : (
          <div className="grid h-full place-items-center text-navy-900/20">
            <UserRound className="size-12" strokeWidth={1} aria-hidden="true" />
          </div>
        )}
        {m.badge && (
          <span className="absolute bottom-1.5 left-1.5 rounded bg-navy-950/85 px-1.5 py-0.5 font-mono text-[0.55rem] font-medium uppercase tracking-wider text-white backdrop-blur-sm">
            {m.badge}
          </span>
        )}
      </div>
      <div className="min-w-0">
        <h3 className="text-lg font-bold">{m.name}</h3>
        <p className="mt-1 text-xs font-medium text-brand">{m.designation}</p>
        {m.bio && <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink">{m.bio}</p>}
      </div>
    </article>
  );
}
