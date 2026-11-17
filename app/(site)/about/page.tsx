import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Eye, Target } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSettings, parseCoreValues, parsePairs } from "@/lib/settings";
import { getPage } from "@/lib/content";
import { renderMarkdown } from "@/lib/markdown";
import { cn } from "@/lib/utils";
import { PageHero, Prose, SectionHeading } from "@/components/site/primitives";
import { Reveal } from "@/components/site/Reveal";
import { DynamicIcon } from "@/components/site/icons";
import { ImageMosaic } from "@/components/site/ImageMosaic";
import { MonoLabel } from "@/components/site/home/BarHeading";
import { FactIcon } from "@/components/site/FactIcon";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Company Profile",
  description: "About UMKHL Pvt. Ltd., developer of the 50 MW Mewa Khola Hydroelectric Project in Taplejung, Nepal.",
};

const VALUE_ICONS = ["leaf", "shield", "target", "heart", "lightbulb", "users"];
const STATUS_STYLE = {
  COMPLETED: { label: "Completed", dot: "bg-brand", text: "text-brand" },
  IN_PROGRESS: { label: "In progress", dot: "bg-energy ring-4 ring-energy/15", text: "text-energy" },
  UPCOMING: { label: "Upcoming", dot: "bg-white ring-2 ring-line", text: "text-muted" },
} as const;

export default async function AboutPage() {
  const [s, about, vision, mission, milestones] = await Promise.all([
    getSettings(),
    getPage("about"),
    getPage("vision"),
    getPage("mission"),
    prisma.milestone.findMany({ orderBy: { order: "asc" } }),
  ]);
  const values = parseCoreValues(s.coreValues);
  const facts = parsePairs(s.companyFacts).filter((f) => f.label && f.value);

  return (
    <>
      <PageHero eyebrow="Company profile" title="Building Nepal's clean energy future" description="UMKHL Pvt. Ltd. is developing the 50 MW Mewa Khola Hydroelectric Project, a run-of-river scheme in Taplejung district." crumbs={[{ label: "About" }]} />

      <section className="section" aria-labelledby="about-heading">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <MonoLabel className="text-brand">Company Profile</MonoLabel>
            <h2 id="about-heading" className="mt-2 text-3xl font-bold md:text-[2.4rem]">About Us</h2>
            <Prose html={renderMarkdown((about?.content ?? "").replace(/^#{1,6} .*$/gm, ""))} className="mt-6 prose-strong:text-navy-900" />
          </Reveal>
          <ImageMosaic elevated />
        </div>
      </section>

      {facts.length > 0 && (
        <section className="section bg-surface" aria-labelledby="glance-heading">
          <div className="container-x">
            <SectionHeading id="glance-heading" eyebrow="Key facts" title="Company at a glance" />
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {facts.map((f, i) => (
                <Reveal key={f.label} delay={(i % 4) * 70} className="card card-elevated flex h-full items-start gap-4 p-5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand">
                    <FactIcon label={f.label} className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <dt className="font-mono text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-muted">{f.label}</dt>
                    <dd className="mt-1 font-semibold leading-snug text-navy-900">{f.value}</dd>
                  </div>
                </Reveal>
              ))}
            </dl>
          </div>
        </section>
      )}

      {(vision || mission) && (
        <section className="section">
          <div className="container-x grid gap-6 md:grid-cols-2">
            {[
              { page: vision, Icon: Eye, label: "Our vision" },
              { page: mission, Icon: Target, label: "Our mission" },
            ].map(({ page, Icon, label }, i) =>
              page ? (
                <Reveal key={label} delay={i * 100} className="card card-elevated h-full p-8 md:p-10">
                  <span className="grid size-12 place-items-center rounded-xl bg-navy-900 text-white">
                    <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <h2 className="mt-6 text-2xl font-bold">{label}</h2>
                  <Prose html={renderMarkdown(page.content)} className="mt-3" />
                </Reveal>
              ) : null,
            )}
          </div>
        </section>
      )}

      {values.length > 0 && (
        <section className="section bg-surface">
          <div className="container-x">
            <SectionHeading eyebrow="Core values" title="What guides our work" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {values.map((v, i) => (
                <Reveal key={v.title} delay={(i % 4) * 70} className="card card-elevated flex h-full items-start gap-4 p-5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand">
                    <DynamicIcon name={VALUE_ICONS[i % VALUE_ICONS.length]} className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold leading-snug">{v.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink">{v.description}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {milestones.length > 0 && (
        <section className="section bg-navy-950 text-white">
          <div className="container-x">
            <SectionHeading eyebrow="Our journey" title="Project milestones" light />
            <ol className="relative grid gap-10 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-12">
              {milestones.map((m, i) => {
                const st = STATUS_STYLE[m.status];
                return (
                  <Reveal as="li" key={m.id} delay={(i % 3) * 80} className="relative border-l border-white/15 pl-8 lg:border-l-0 lg:border-t lg:pl-0 lg:pt-10">
                    <span className={cn("absolute -left-[8px] top-0.5 size-[15px] rounded-full lg:-top-[8px] lg:left-0", st.dot)} aria-hidden="true" />
                    <p className={cn("text-xs font-semibold uppercase tracking-wider", m.status === "UPCOMING" ? "text-white/50" : "text-white/80")}>
                      {m.dateLabel || st.label}
                    </p>
                    <h3 className="mt-2 text-lg font-semibold text-white">{m.title}</h3>
                    {m.description && <p className="mt-2 text-sm text-white/60">{m.description}</p>}
                    <span className="sr-only">Status: {st.label}</span>
                  </Reveal>
                );
              })}
            </ol>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container-x grid gap-4 md:grid-cols-3">
          {[
            { href: "/about/team#board", title: "Board of Directors", text: "The board guiding UMKHL's strategy and governance." },
            { href: "/about/team#management", title: "Management Team", text: "Leadership for finance, contracts and compliance." },
            { href: "/about/team#technical", title: "Technical Team", text: "Engineers delivering the works on site." },
          ].map((l) => (
            <Link key={l.href} href={l.href} className="group card card-elevated flex items-center justify-between gap-6 p-8">
              <span>
                <span className="block font-display text-xl font-bold text-navy-900">{l.title}</span>
                <span className="mt-1 block text-sm text-muted">{l.text}</span>
              </span>
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-surface text-navy-900 transition-colors group-hover:bg-brand group-hover:text-white">
                <ArrowRight className="size-4" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
