import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronRight, Headset, Landmark } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSettings, parsePairs } from "@/lib/settings";
import { getPage, visiblePostWhere } from "@/lib/content";
import { renderMarkdown } from "@/lib/markdown";
import { cn, formatDate, siteUrl } from "@/lib/utils";
import { CountUp, Reveal } from "@/components/site/Reveal";
import { JsonLd, Prose } from "@/components/site/primitives";
import { DynamicIcon } from "@/components/site/icons";
import { BarHeading, MonoLabel } from "@/components/site/home/BarHeading";
import { Roadmap } from "@/components/site/home/Roadmap";
import { ImageMosaic } from "@/components/site/ImageMosaic";

export const revalidate = 300;

const BOUNDARY_ICONS = ["compass", "mountain", "south", "chart"];

export default async function HomePage() {
  const [s, stats, features, about, milestones, partners, posts] = await Promise.all([
    getSettings(),
    prisma.stat.findMany({ orderBy: { order: "asc" }, take: 4 }),
    prisma.keyFeature.findMany({ orderBy: { order: "asc" }, take: 3 }),
    getPage("about"),
    prisma.milestone.findMany({ orderBy: { order: "asc" } }),
    prisma.partner.findMany({ where: { active: true }, orderBy: { order: "asc" } }),
    prisma.post.findMany({ where: visiblePostWhere(), orderBy: { publishedAt: "desc" }, take: 3, include: { category: true } }),
  ]);

  const heroMeta = parsePairs(s.heroMeta);
  const boundaries = parsePairs(s.boundaries);
  const [captionLabel, captionTitle] = s.featureImageCaption.split("|").map((x) => x.trim());
  const banks = partners.filter((p) => p.type === "BANK");
  const contractors = partners.filter((p) => p.type === "CONTRACTOR");
  const aboutHtml = renderMarkdown((about?.content ?? "").replace(/^#{1,6} .*$/gm, ""));

  return (
    <>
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

      {/* ───────────── Hero ───────────── */}
      <section className="px-3 pt-[84px] md:px-4 md:pt-24">
        <div className="relative isolate overflow-hidden rounded-2xl bg-navy-950 md:rounded-[20px]">
          <Image src="/images/mountains.jpg" alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950/95 via-navy-950/65 to-navy-950/10" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950/60 via-transparent to-transparent" />
          <div className="container-x py-16 md:py-24 lg:py-28">
            <Reveal>
              <h1 className="max-w-2xl text-[2.5rem] font-bold leading-[1.08] text-white md:text-[3.6rem]">{s.heroTitle}</h1>
            </Reveal>
            <Reveal delay={100}>
              <p className="mt-6 max-w-xl text-[0.95rem] leading-relaxed text-white/75 md:text-base">{s.heroSubtitle}</p>
            </Reveal>
            <Reveal delay={180} className="mt-9 flex flex-wrap gap-3">
              <a href="#salient-metrics" className="btn btn-sky btn-square">
                Explore Salient Metrics <ArrowRight className="size-4" aria-hidden="true" />
              </a>
              <Link href="/contact" className="btn btn-glass btn-square">
                <Headset className="size-4" aria-hidden="true" /> Contact Project Engineers
              </Link>
            </Reveal>
            {heroMeta.length > 0 && (
              <Reveal delay={260}>
                <dl className="mt-12 flex flex-wrap gap-x-12 gap-y-5">
                  {heroMeta.map((m) => (
                    <div key={m.label} className="flex flex-col">
                      <dt>
                        <MonoLabel className="text-sky/70">{m.label}</MonoLabel>
                      </dt>
                      <dd className="mt-1 font-display text-base font-semibold text-white">{m.value}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            )}
          </div>
        </div>
      </section>

      {/* ───────────── Salient metrics ───────────── */}
      {stats.length > 0 && (
        <section id="salient-metrics" aria-label="Salient metrics" className="scroll-mt-24 pt-10 md:pt-14">
          <div className="container-x grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {stats.map((st, i) => (
              <Reveal key={st.id} delay={i * 70} className="card card-elevated flex h-full flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <span className="grid size-10 place-items-center rounded-lg bg-brand-50 text-brand">
                    <DynamicIcon name={st.icon} className="size-5" />
                  </span>
                  <MonoLabel className="rounded bg-panel px-2 py-1 text-brand">{st.label}</MonoLabel>
                </div>
                <p className="mt-5 font-display text-[1.9rem] font-bold leading-none text-navy-900">
                  <CountUp value={st.value} />
                  {st.unit && <span className="ml-1 text-xs font-semibold text-brand">{st.unit}</span>}
                </p>
                {st.description && <p className="mt-3 text-[0.8rem] leading-relaxed text-ink">{st.description}</p>}
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* ───────────── About ───────────── */}
      <section className="py-16 md:py-20" aria-labelledby="about-heading">
        <div className="container-x">
          <BarHeading eyebrow="Corporate Infrastructure" title="About Us" />
          <div className="grid items-center gap-10 rounded-2xl bg-panel p-6 md:p-10 lg:grid-cols-2 lg:gap-14 lg:p-12">
            <Reveal>
              <MonoLabel className="text-brand">Project Profile</MonoLabel>
              <h3 id="about-heading" className="mt-2 text-3xl font-bold md:text-[2.1rem]">Who We Are</h3>
              <Prose html={aboutHtml} className="mt-5 text-[0.9rem] prose-p:my-3 prose-strong:text-navy-900" />
              {boundaries.length > 0 && (
                <dl className="mt-6 grid gap-3 sm:grid-cols-2">
                  {boundaries.map((b, i) => (
                    <div key={b.label} className="flex items-center gap-3 rounded-lg bg-white px-4 py-3 ring-1 ring-line">
                      <DynamicIcon name={BOUNDARY_ICONS[i % BOUNDARY_ICONS.length]} className="size-4 shrink-0 text-brand" />
                      <div>
                        <dt className="font-mono text-[0.58rem] uppercase tracking-wider text-muted">{b.label}</dt>
                        <dd className="text-[0.82rem] font-semibold text-navy-900">{b.value}</dd>
                      </div>
                    </div>
                  ))}
                </dl>
              )}
              <Link href="/about" className="btn btn-navy btn-square btn-sm mt-8">
                Corporate Dossier &amp; Governance <ChevronRight className="size-4" aria-hidden="true" />
              </Link>
            </Reveal>
            <ImageMosaic />
          </div>
        </div>
      </section>

      {/* ───────────── Features ───────────── */}
      <section className="pb-16 md:pb-20" aria-labelledby="features-heading">
        <div className="container-x">
          <BarHeading eyebrow="Technical Specifications" title="Our Features" />
          <div className="card grid items-center gap-8 p-5 shadow-card md:p-8 lg:grid-cols-[1fr_1.15fr] lg:gap-12">
            <Reveal className="relative aspect-[4/3] overflow-hidden rounded-xl bg-navy-950">
              <Image src="/images/tunnel.jpg" alt="Engineers at the headrace tunnel face" fill sizes="(min-width: 1024px) 520px, 100vw" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/10 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5">
                {captionLabel && <MonoLabel className="text-white/70">{captionLabel}</MonoLabel>}
                {captionTitle && <p className="mt-1 font-display text-lg font-semibold text-white">{captionTitle}</p>}
              </div>
            </Reveal>
            <Reveal delay={120}>
              <MonoLabel className="text-brand">Hydraulic Engineering</MonoLabel>
              <h3 id="features-heading" className="mt-2 text-3xl font-bold md:text-[2.1rem]">Our Salient Features</h3>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {features.map((f) => (
                  <div key={f.id} className="rounded-xl bg-panel p-4">
                    <span className="grid size-9 place-items-center rounded-lg bg-white text-brand ring-1 ring-line">
                      <DynamicIcon name={f.icon} className="size-[18px]" />
                    </span>
                    <p className="mt-4 font-display text-[0.92rem] font-semibold text-navy-900">{f.title}</p>
                    <p className="mt-1.5 text-[0.75rem] leading-relaxed text-ink">{f.description}</p>
                  </div>
                ))}
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-5">
                <Link href="/project" className="btn btn-navy btn-square btn-sm">
                  View Full Hydraulic Dossier <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                {s.featuresUpdated && <span className="font-mono text-[0.7rem] text-muted">Updated: {s.featuresUpdated}</span>}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ───────────── Milestone roadmap ───────────── */}
      {milestones.length > 0 && (
        <section className="pb-16 md:pb-24" aria-labelledby="roadmap-heading">
          <div className="container-x">
            <BarHeading id="roadmap-heading" eyebrow="Project Timeline" title="Milestone Roadmap & Critical Path" description={s.roadmapIntro || undefined} />
            <Reveal className="card p-5 shadow-card md:p-8 lg:p-10">
              <Roadmap milestones={milestones} />
            </Reveal>
          </div>
        </section>
      )}

      {/* ───────────── Banking partners ───────────── */}
      {banks.length > 0 && (
        <section className="pb-16 md:pb-20" aria-label="Banking partners">
          <div className="container-x">
            <BarHeading title="Our Banking Partners" description={s.bankingIntro} align="center" />
            <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
              {banks.map((b, i) => (
                <Reveal as="li" key={b.id} delay={i * 60} className="card card-elevated flex flex-col items-center px-4 py-7 text-center">
                  {b.logoUrl ? (
                    <Image src={b.logoUrl} alt="" width={120} height={48} className="h-12 w-auto object-contain" />
                  ) : (
                    <span className="grid size-11 place-items-center rounded-lg bg-brand-50 text-brand">
                      <Landmark className="size-5" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                  )}
                  <p className="mt-4 font-display text-[0.95rem] font-semibold text-navy-900">{b.name}</p>
                  {b.role && <MonoLabel className={cn("mt-1 text-[0.55rem]", /lead/i.test(b.role) ? "text-brand" : "text-muted")}>{b.role}</MonoLabel>}
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ───────────── Contracting partners ───────────── */}
      {contractors.length > 0 && (
        <section className="pb-16 md:pb-24" aria-label="Contracting partners">
          <div className="container-x">
            <BarHeading title="Our Contracting Partners" description={s.contractingIntro} align="center" />
            <ul className="grid gap-4 md:grid-cols-3 lg:gap-6">
              {contractors.map((c, i) => (
                <Reveal as="li" key={c.id} delay={i * 80} className="card card-elevated flex flex-col items-center px-6 py-9 text-center">
                  {c.logoUrl ? (
                    <Image src={c.logoUrl} alt="" width={140} height={56} className="h-14 w-auto object-contain" />
                  ) : (
                    <span className="font-display text-3xl font-bold tracking-tight text-brand">{c.shortName || c.name.slice(0, 3).toUpperCase()}</span>
                  )}
                  <p className="mt-4 font-display text-base font-semibold text-navy-900">{c.name}</p>
                  {c.description && <p className="mt-2 max-w-xs text-[0.8rem] leading-relaxed text-ink">{c.description}</p>}
                  {c.tag && <MonoLabel className="mt-5 rounded bg-panel px-2.5 py-1 text-[0.55rem] text-brand">{c.tag}</MonoLabel>}
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ───────────── Latest news ───────────── */}
      <section className="pb-16 md:pb-24" aria-labelledby="news-heading">
        <div className="container-x">
          <BarHeading
            id="news-heading"
            title="Latest News & Notices"
            action={
              <Link href="/news" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
                View Notice Archive <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            }
          />
          {posts.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-3">
              {posts.map((p, i) => (
                <Reveal as="article" key={p.id} delay={i * 80} className="card card-elevated group relative flex h-full flex-col p-6">
                  <div className="flex items-center justify-between gap-3">
                    {p.category ? <MonoLabel className="rounded bg-panel px-2 py-1 text-[0.55rem] text-brand">{p.category.name}</MonoLabel> : <span />}
                    <time dateTime={p.publishedAt?.toISOString()} className="font-mono text-[0.65rem] text-muted">{formatDate(p.publishedAt)}</time>
                  </div>
                  <h3 className="mt-4 font-display text-[1.05rem] font-semibold leading-snug">
                    <Link href={`/news/${p.slug}`} className="after:absolute after:inset-0">{p.title}</Link>
                  </h3>
                  <p className="mt-2 line-clamp-3 text-[0.82rem] leading-relaxed text-ink">{p.excerpt}</p>
                  <span className="mt-auto inline-flex items-center gap-1 pt-5 text-[0.8rem] font-semibold text-navy-900 group-hover:text-brand">
                    Read Notice <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="text-ink">News and notices will be published here soon.</p>
          )}
        </div>
      </section>

    </>
  );
}
