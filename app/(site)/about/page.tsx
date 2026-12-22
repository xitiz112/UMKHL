import type { Metadata } from "next";
import Link from "next/link";
import { getSettings, parseCoreValues, parsePairs } from "@/lib/settings";
import { getMilestones, getPage } from "@/lib/data";
import { renderMarkdown } from "@/lib/markdown";
import { cn } from "@/lib/utils";
import { PageHero, Prose, SectionHeading } from "@/components/site/primitives";
import { CoreValues } from "@/components/site/CoreValues";
import { ImageMosaic } from "@/components/site/ImageMosaic";
import { TunnelRoadmap } from "@/components/site/home/TunnelRoadmap";
import home from "@/components/site/home/home.module.css";
import css from "@/components/site/pages.module.css";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Company Profile",
  description: "About UMKHL Pvt. Ltd., developer of the 50 MW Mewa Khola Hydroelectric Project in Taplejung, Nepal.",
};

const TEAMS = [
  { href: "/about/team#board", title: "Board of Directors", text: "The board guiding UMKHL's strategy and governance." },
  { href: "/about/team#management", title: "Management Team", text: "Leadership for finance, contracts and compliance." },
  { href: "/about/team#technical", title: "Technical Team", text: "Engineers delivering the works on site." },
];

export default async function AboutPage() {
  const [s, about, vision, mission, milestones] = await Promise.all([
    getSettings(),
    getPage("about"),
    getPage("vision"),
    getPage("mission"),
    getMilestones(),
  ]);
  const values = parseCoreValues(s.coreValues);
  const facts = parsePairs(s.companyFacts).filter((f) => f.label && f.value);

  return (
    <>
      <PageHero
        title="Building Nepal's clean energy future"
        description="UMKHL Pvt. Ltd. is developing the 50 MW Mewa Khola Hydroelectric Project, a run-of-river scheme in Taplejung district."
        crumbs={[{ label: "About" }]}
        scene="village"
      />

      <section className={css.section} aria-labelledby="about-heading">
        <div className={cn("container-x items-center", css.split)}>
          <div>
            <h2 id="about-heading" className={home.h2}>About us</h2>
            <Prose html={renderMarkdown((about?.content ?? "").replace(/^#{1,6} .*$/gm, ""))} className={home.aboutText} />
          </div>
          <ImageMosaic />
        </div>
      </section>

      {facts.length > 0 && (
        <section className={cn(css.section, css.mist)} aria-labelledby="glance-heading">
          <div className="container-x">
            <SectionHeading id="glance-heading" title="Company at a glance" />
            <dl className={css.rows}>
              {facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {(vision || mission) && (
        <section className={cn(css.section, css.deep)} aria-label="Vision and mission">
          <div className="container-x">
            {[
              { page: vision, label: "Our vision" },
              { page: mission, label: "Our mission" },
            ].map(({ page, label }) =>
              page ? (
                <div key={label} className={css.statement}>
                  <h2>{label}</h2>
                  <div className={css.statementText} dangerouslySetInnerHTML={{ __html: renderMarkdown(page.content) }} />
                </div>
              ) : null,
            )}
          </div>
        </section>
      )}

      {values.length > 0 && (
        <section className={css.section} aria-labelledby="values-heading">
          <div className="container-x">
            <h2 id="values-heading" className="text-2xl font-semibold">What guides our work</h2>
            <CoreValues values={values} />
          </div>
        </section>
      )}

      {milestones.length > 0 && (
        <section className={home.tunnel} aria-labelledby="milestones-heading">
          <div className="container-x">
            <h2 id="milestones-heading" className={home.h2}>Project milestones</h2>
          </div>
          <TunnelRoadmap milestones={milestones} />
        </section>
      )}

      <section className={css.section} aria-labelledby="teams-heading">
        <div className="container-x">
          <SectionHeading id="teams-heading" title="Meet the team" />
          <ul className={css.links}>
            {TEAMS.map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{l.title}</Link>
                <p>{l.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
