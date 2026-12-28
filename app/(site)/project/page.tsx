import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { getPage, getSalientFeatures, getStats } from "@/lib/data";
import { renderMarkdown } from "@/lib/markdown";
import { cn } from "@/lib/utils";
import { PageHero, Prose, SectionHeading } from "@/components/site/primitives";
import { SalientFeaturesTable } from "@/components/site/SalientFeaturesTable";
import home from "@/components/site/home/home.module.css";
import css from "@/components/site/pages.module.css";
import { img } from "@/lib/images";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Mewa Khola Hydroelectric Project",
  description: "Technical overview and salient features of the 50 MW Mewa Khola run-of-river hydroelectric project in Taplejung, Nepal.",
};

export default async function ProjectPage() {
  const [s, page, stats, features] = await Promise.all([
    getSettings(),
    getPage("project"),
    getStats(),
    getSalientFeatures(),
  ]);

  // Water and height make the power, so those three figures lead; the rest follow as a list.
  const stat = (label: string) => stats.find((x) => x.label.toLowerCase() === label);
  const [flow, head, power] = [stat("design discharge"), stat("gross head"), stat("installed capacity")];
  const equation = flow && head && power ? [
    { st: flow, label: "This much water" },
    { st: head, label: "falling this far" },
    { st: power, label: "makes this much power" },
  ] : [];
  const others = stats.filter((x) => !equation.some((e) => e.st.id === x.id));

  return (
    <>
      <PageHero
        title="Mewa Khola Hydroelectric Project"
        description="A 50 MW run-of-river project harnessing the Mewa Khola in Taplejung district, Koshi Province, Nepal."
        crumbs={[{ label: "Project" }]}
        scene="plant"
      />

      <section className={css.section} aria-labelledby="overview-heading">
        <div className={cn("container-x", css.split)}>
          <div>
            <h2 id="overview-heading" className={home.h2}>Clean power from the rivers of eastern Nepal</h2>
            <Prose html={renderMarkdown(page?.content ?? "")} className={home.aboutText} />
            <div className={css.actions}>
              <a href={s.companyProfileUrl || "/downloads"} className={home.button}>Get the project brochure</a>
              <Link href="/gallery" className={home.textLink}>See site photos</Link>
            </div>
          </div>
          <div>
            <iframe
              title="Map of Taplejung district, Nepal"
              src="https://www.google.com/maps?q=Taplejung,+Nepal&z=9&output=embed"
              className={cn(css.map, "aspect-[4/3]")}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <p className="mt-3">Taplejung district, Koshi Province (formerly Province 1), eastern Nepal.</p>
          </div>
        </div>
      </section>

      {stats.length > 0 && (
        <section className={cn(css.section, css.deep)} aria-labelledby="figures-heading">
          <div className="container-x">
            <h2 id="figures-heading" className={home.h2}>The project in numbers</h2>
            {equation.length > 0 && (
              <dl className={css.equation}>
                {equation.map(({ st, label }) => (
                  <div key={st.id} className={cn(st === power && css.result)}>
                    <dt>{label}</dt>
                    <dd>{st.value}<small>{st.unit}</small></dd>
                  </div>
                ))}
              </dl>
            )}
            <dl className={css.figures}>
              {others.map((st) => (
                <div key={st.id}>
                  <dt>{st.label}</dt>
                  <dd>{st.value} {st.unit}</dd>
                  {st.description && <dd className="!text-base !font-normal !leading-normal !tracking-normal ![font-stretch:100%]"><p>{st.description}</p></dd>}
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      <section id="salient-features" className={css.section} aria-labelledby="features-heading">
        <div className="container-x">
          <SectionHeading id="features-heading" title="Salient features" description="Key technical parameters of the Mewa Khola Hydroelectric Project." />
          <SalientFeaturesTable rows={features} />
        </div>
      </section>

      <div className={css.panorama}>
        <Image src={img("powerhouse-penstock.jpg")} alt="The penstock running down the hillside to the powerhouse beside the Mewa Khola" fill sizes="100vw" className="object-cover" style={{ objectPosition: "50% 60%" }} />
      </div>
    </>
  );
}
