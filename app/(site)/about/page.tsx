import type { Metadata } from "next";
import Link from "next/link";
import { Eye, Target } from "lucide-react";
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
        <section className={cn(css.section, css.deep, css.purpose)} aria-labelledby="purpose-heading">
          <div className="container-x">
            <p className={css.purposeEyebrow}>Why we exist</p>
            <h2 id="purpose-heading" className={home.h2}>Vision and mission</h2>
            <div className={css.statements}>
              {[
                { page: vision, label: "Our vision", Icon: Eye, accent: "var(--melt)", ink: "var(--melt)" },
                { page: mission, label: "Our mission", Icon: Target, accent: "var(--gurans)", ink: "#ff8fa0" },
              ]
                .filter((s) => s.page)
                .map(({ page, label, Icon, accent, ink }, i) => (
                  <article key={label} className={css.statement} style={{ "--accent": accent, "--accent-ink": ink } as React.CSSProperties}>
                    <span className={css.statementNumber} aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                    <div className={css.statementHead}>
                      <span className={css.statementIcon} aria-hidden="true"><Icon /></span>
                      <h3>{label}</h3>
                    </div>
                    <div className={css.statementText} dangerouslySetInnerHTML={{ __html: renderMarkdown(page!.content) }} />
                  </article>
                ))}
            </div>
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
