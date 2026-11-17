import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { getPage } from "@/lib/content";
import { renderMarkdown } from "@/lib/markdown";
import { CountUp, Reveal } from "@/components/site/Reveal";
import { Eyebrow, PageHero, Prose, SectionHeading } from "@/components/site/primitives";
import { DynamicIcon } from "@/components/site/icons";
import { SalientFeaturesTable } from "@/components/site/SalientFeaturesTable";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Mewa Khola Hydroelectric Project",
  description: "Technical overview and salient features of the 50 MW Mewa Khola run-of-river hydroelectric project in Taplejung, Nepal.",
};

export default async function ProjectPage() {
  const [s, page, stats, features] = await Promise.all([
    getSettings(),
    getPage("project"),
    prisma.stat.findMany({ orderBy: { order: "asc" } }),
    prisma.salientFeature.findMany({
      orderBy: { order: "asc" },
      select: { id: true, group: true, parameter: true, value: true, unit: true, highlight: true },
    }),
  ]);

  return (
    <>
      <PageHero
        eyebrow="The project"
        title="Mewa Khola Hydroelectric Project"
        description="A 50 MW run-of-river project harnessing the Mewa Khola in Taplejung district, Koshi Province, Nepal."
        crumbs={[{ label: "Project" }]}
      />

      <section className="section">
        <div className="container-x grid gap-14 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
          <Reveal>
            <Eyebrow>Overview</Eyebrow>
            <h2 className="mt-4 text-3xl font-bold md:text-[2.5rem]">Clean power from the rivers of eastern Nepal</h2>
            <Prose html={renderMarkdown(page?.content ?? "")} className="mt-6" />
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={s.companyProfileUrl || "/downloads"} className="btn btn-navy">
                <Download className="size-4" aria-hidden="true" /> Project brochure
              </a>
              <Link href="/gallery" className="btn btn-outline">
                View site photos <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="overflow-hidden rounded-2xl ring-1 ring-line">
              <iframe
                title="Map of Taplejung district, Nepal"
                src="https://www.google.com/maps?q=Taplejung,+Nepal&z=9&output=embed"
                className="aspect-[4/3] w-full grayscale-[40%]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <p className="mt-3 text-xs text-muted">Project location: Taplejung district, Koshi Province (formerly Province 1), eastern Nepal.</p>
          </Reveal>
        </div>
      </section>

      {stats.length > 0 && (
        <section aria-label="Key figures" className="bg-navy-950 py-14 text-white md:py-16">
          <dl className="container-x grid grid-cols-2 gap-y-10 lg:grid-cols-4">
            {stats.map((st) => (
              <div key={st.id} className="flex flex-col items-center border-white/10 px-2 text-center lg:border-l lg:px-8 lg:[&:nth-child(4n+1)]:border-l-0">
                <dt className="order-last mt-1 text-sm text-white/60">{st.label}</dt>
                <dd className="flex items-center gap-3 font-display text-3xl font-extrabold md:text-4xl">
                  <DynamicIcon name={st.icon} className="size-6 text-brand" />
                  <span>
                    <CountUp value={st.value} />
                    <span className="ml-1 text-lg font-semibold text-white/60">{st.unit}</span>
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section id="salient-features" className="section scroll-mt-20">
        <div className="container-x">
          <SectionHeading eyebrow="Technical data" title="Salient features" description="Key technical parameters of the Mewa Khola Hydroelectric Project." />
          <Reveal>
            <SalientFeaturesTable rows={features} />
          </Reveal>
        </div>
      </section>

      <section aria-label="Project site" className="relative h-[220px] overflow-hidden md:h-[320px]">
        <Image src="/images/mountains.jpg" alt="Forested hills above the Mewa Khola headworks" fill sizes="100vw" className="object-cover" />
      </section>
    </>
  );
}
