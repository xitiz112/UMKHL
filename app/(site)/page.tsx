import Image from "next/image";
import Link from "next/link";
import localFont from "next/font/local";
import { getSettings, parsePairs } from "@/lib/settings";
import { getActivePartners, getKeyFeatures, getMilestones, getPage, getPosts, getStats } from "@/lib/data";
import { renderMarkdown } from "@/lib/markdown";
import { cn, formatDate, siteUrl } from "@/lib/utils";
import { JsonLd, Prose } from "@/components/site/primitives";
import { SkyFlight } from "@/components/site/home/SkyFlight";
import { RiverSection } from "@/components/site/home/RiverSection";
import { Stations, type Station } from "@/components/site/home/Stations";
import { TunnelRoadmap } from "@/components/site/home/TunnelRoadmap";
import css from "@/components/site/home/home.module.css";
import { img } from "@/lib/images";

export const revalidate = 300;

// The river's name in the hero is set in Anek's Devanagari sibling, subset to just those letters.
const anekNepali = localFont({ variable: "--font-nepali", src: "../fonts/AnekDevanagari-mewakhola.woff2", weight: "600", display: "swap", preload: false, adjustFontFallback: false });

export default async function HomePage() {
  const [s, stats, features, about, milestones, partners, posts] = await Promise.all([
    getSettings(),
    getStats(),
    getKeyFeatures(3),
    getPage("about"),
    getMilestones(),
    getActivePartners(),
    getPosts({ take: 4 }).then((r) => r.posts),
  ]);

  const stat = (label: string) => stats.find((x) => x.label.toLowerCase() === label.toLowerCase());
  const figure = (label: string) => {
    const x = stat(label);
    return x ? `${x.value} ${x.unit}`.trim() : undefined;
  };
  const number = (label: string, fallback: number) => parseFloat(stat(label)?.value.replace(/,/g, "") ?? "") || fallback;

  const scheme = {
    capacity: number("Installed capacity", 50),
    discharge: number("Design discharge", 30.48),
    head: figure("Gross head") ?? "206.60 m",
    tunnel: figure("Headrace Tunnel") ?? "4,793 m",
    line: figure("Transmission line") ?? "132 kV",
  };

  const stations: Station[] = [
    {
      name: "Headworks",
      image: img("headworks-aerial.jpg"),
      alt: "The weir, intake and settling basins on the Mewa Khola seen from above",
      figure: figure("Design discharge"),
      text: "A 30 m concrete-infilled boulder weir turns part of the river into two side intakes. There is no large reservoir: the plant runs on the river's own flow, and at least 1.07 m³/s always stays in the river.",
    },
    {
      name: "Settling basins",
      image: img("settling-basin.jpg"),
      alt: "Three long concrete settling basins full of water beside the river",
      figure: "3 × 65 m",
      text: "In three surface basins, each 65 m long, the water slows down so 93% of particles down to 0.15 mm settle out before they can wear the turbines.",
    },
    {
      name: "Headrace tunnel",
      image: img("tunnel-inspection.jpg"),
      alt: "Engineers walking through the water-filled headrace tunnel",
      figure: figure("Headrace Tunnel"),
      text: stat("Headrace Tunnel")?.description || "The tunnel carries the water through the mountain.",
    },
    {
      name: "Powerhouse",
      image: img("powerhouse-generators.jpg"),
      alt: "The three generating units inside the powerhouse",
      figure: figure("Turbine Type"),
      text: "A 531 m steel penstock drops the water 206.6 m to the surface powerhouse, where three vertical-axis Francis turbines of 17.2 MW each turn the generators.",
    },
    {
      name: "Grid",
      image: img("switchyard-transformers.jpg"),
      alt: "Step-up transformers and the 132 kV switchyard beside the powerhouse",
      figure: figure("Transmission line"),
      text: "Transformers step the power up from 11 kV to 132 kV, and about 8 km of single-circuit line carries it to NEA's Dhungesanghu substation.",
    },
  ];

  const boundaries = parsePairs(s.boundaries);
  const side = (name: string) => boundaries.find((b) => b.label.toLowerCase().includes(name))?.value;
  const banks = partners.filter((p) => p.type === "BANK");
  const contractors = partners.filter((p) => p.type === "CONTRACTOR");
  const aboutHtml = renderMarkdown((about?.content ?? "").replace(/^#{1,6} .*$/gm, ""));
  const [lead, ...rest] = posts;

  return (
    <div className={anekNepali.variable}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: s.siteName,
          url: siteUrl,
          logo: `${siteUrl}/logo.png`,
          email: s.email,
          telephone: s.phone,
          address: { "@type": "PostalAddress", streetAddress: s.address, addressCountry: "NP" },
        }}
      />

      <SkyFlight />

      <RiverSection scheme={scheme} stations={stations}>
        <h1 className={css.title}>{s.heroTitle}</h1>
        <p className={css.heroText}>{s.heroSubtitle}</p>
        <div className={css.heroActions}>
          <Link href="/project" className={css.button}>See the project</Link>
          <Link href="/contact" className={css.textLink}>Contact the engineers</Link>
        </div>
      </RiverSection>

      <section className={css.under} aria-labelledby="stations-heading">
        <Stations stations={stations} heading={<h2 id="stations-heading" className={css.h2}>Follow the water</h2>} />
        <div className="container-x">
          {features.length > 0 && (
            <div className={css.features}>
              {features.map((f) => (
                <div key={f.id}>
                  <h3>{f.title}</h3>
                  <p>{f.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className={css.about} aria-labelledby="about-heading">
        <div className={cn("container-x", css.aboutGrid)}>
          <div>
            <h2 id="about-heading" className={css.h2}>Who we are</h2>
            <Prose html={aboutHtml} className={css.aboutText} />
            <Link href="/about" className={cn(css.textLink, "mt-6")}>Read the company profile</Link>
          </div>
          <div className={css.compass}>
            <div className={css.north}><small>North</small>{side("north") ?? "Tibet, China"}</div>
            {side("west") && <div className={css.west}><small>West</small>{side("west")}</div>}
            <div className={css.centre}>
              <span className={css.needle} aria-hidden="true" />
              <strong>Taplejung</strong>
              {side("municipalit") && <small>{side("municipalit")}</small>}
            </div>
            {side("east") && <div className={css.east}><small>East</small>{side("east")}</div>}
            {side("south") && <div className={css.south}><small>South</small>{side("south")}</div>}
          </div>
        </div>
      </section>

      {milestones.length > 0 && (
        <section className={css.tunnel} aria-labelledby="roadmap-heading">
          <div className="container-x">
            <h2 id="roadmap-heading" className={css.h2}>How far along we are</h2>
            {s.roadmapIntro && <p className={css.lead}>{s.roadmapIntro}</p>}
          </div>
          <TunnelRoadmap milestones={milestones} />
        </section>
      )}

      {partners.length > 0 && (
        <section className={css.partners}>
          <div className={cn("container-x", css.partnerGrid)}>
            {contractors.length > 0 && (
              <div>
                <h2 className={css.h2}>Our contracting partners</h2>
                <p className={css.lead}>{s.contractingIntro}</p>
                <ul className={css.builders} tabIndex={0} aria-label="Contracting partners">
                  {contractors.map((c) => (
                    <li key={c.id}>
                      {c.logoUrl && <Image src={c.logoUrl} alt="" width={140} height={48} className="mb-3 h-12 w-auto object-contain" />}
                      <h3>{c.name}</h3>
                      {c.description && <p>{c.description.replace(/\s*•\s*/g, ": ")}</p>}
                      {c.tag && <p>{c.tag}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {banks.length > 0 && (
              <div>
                <h2 className={css.h2}>Our banking partners</h2>
                <p className={css.lead}>{s.bankingIntro}</p>
                <ul className={css.banks}>
                  {banks.map((b) => (
                    <li key={b.id}>
                      {b.name}
                      {b.role && <span>{b.role}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      <section className={css.news} aria-labelledby="news-heading">
        <div className="container-x">
          <div className={css.newsHead}>
            <h2 id="news-heading" className={css.h2}>News and notices</h2>
            <Link href="/news" className={css.textLink}>See all news</Link>
          </div>
          {lead ? (
            <div className={css.newsGrid}>
              <article className={cn(css.story, css.leadStory)}>
                <div className={css.leadPhoto}>
                  <Image src={lead.coverUrl || img("headworks-valley.jpg")} alt="" fill sizes="(min-width: 1024px) 1600px, 300vw" className="object-cover" />
                </div>
                <time dateTime={lead.publishedAt?.toISOString()}>{formatDate(lead.publishedAt)}</time>
                <h3><Link href={`/news/${lead.slug}`}>{lead.title}</Link></h3>
                <p>{lead.excerpt}</p>
              </article>
              <div className={css.rest}>
                {rest.map((p) => (
                  <article key={p.id} className={css.story}>
                    <time dateTime={p.publishedAt?.toISOString()}>{formatDate(p.publishedAt)}</time>
                    <h3><Link href={`/news/${p.slug}`}>{p.title}</Link></h3>
                  </article>
                ))}
              </div>
            </div>
          ) : (
            <p className={css.lead}>News and notices will be published here soon.</p>
          )}
        </div>
      </section>
    </div>
  );
}
