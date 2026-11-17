import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

/** Thin flowing wave lines: the brand motif taken from the logo. */
export function WaveLines({ className, stroke = "currentColor" }: { className?: string; stroke?: string }) {
  return (
    <svg className={cn("pointer-events-none", className)} viewBox="0 0 1200 400" fill="none" preserveAspectRatio="none" aria-hidden="true">
      {Array.from({ length: 7 }).map((_, i) => (
        <path
          key={i}
          d={`M0 ${120 + i * 26} C 200 ${60 + i * 26}, 400 ${200 + i * 26}, 600 ${130 + i * 26} S 1000 ${50 + i * 26}, 1200 ${140 + i * 26}`}
          stroke={stroke}
          strokeWidth="1"
          opacity={1 - i * 0.12}
        />
      ))}
    </svg>
  );
}

export function Eyebrow({ children, light = false, className }: { children: React.ReactNode; light?: boolean; className?: string }) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2.5 text-[0.72rem] font-semibold uppercase tracking-[0.18em]",
        light ? "text-white/70" : "text-brand",
        className,
      )}
    >
      <span className="h-px w-6 bg-energy" aria-hidden="true" />
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  light = false,
  action,
  id,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  light?: boolean;
  action?: React.ReactNode;
  id?: string;
}) {
  return (
    <Reveal
      className={cn(
        "mb-10 flex flex-col gap-6 lg:mb-14",
        align === "center" ? "items-center text-center" : "md:flex-row md:items-end md:justify-between",
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        <Eyebrow light={light}>{eyebrow}</Eyebrow>
        <h2 id={id} className={cn("mt-4 text-3xl font-bold md:text-[2.5rem]", light && "text-white")}>{title}</h2>
        {description && <p className={cn("mt-4 text-base md:text-lg", light ? "text-white/70" : "text-ink")}>{description}</p>}
      </div>
      {action}
    </Reveal>
  );
}

export function PageHero({
  eyebrow,
  title,
  description,
  crumbs = [],
  image = "/images/river.jpg",
}: {
  eyebrow: string;
  title: string;
  description?: string;
  crumbs?: { label: string; href?: string }[];
  image?: string | null;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-navy-950 pb-16 pt-36 text-white md:pb-20 md:pt-44">
      {image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-25" />
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy-950/70 via-navy-950/80 to-navy-950" />
      <WaveLines className="absolute -bottom-10 left-0 -z-10 h-64 w-full text-brand/40" />
      <div className="container-x">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-white/60">
          <Link href="/" className="hover:text-white">Home</Link>
          {crumbs.map((c) => (
            <span key={c.label} className="flex items-center gap-1.5">
              <ChevronRight className="size-3" aria-hidden="true" />
              {c.href ? <Link href={c.href} className="hover:text-white">{c.label}</Link> : <span className="text-white/90">{c.label}</span>}
            </span>
          ))}
        </nav>
        <Eyebrow light>{eyebrow}</Eyebrow>
        <h1 className="mt-4 max-w-3xl text-4xl font-bold text-white md:text-[3.25rem]">{title}</h1>
        {description && <p className="mt-5 max-w-2xl text-base text-white/70 md:text-lg">{description}</p>}
      </div>
    </section>
  );
}

export function EmptyState({ title, description, icon }: { title: string; description?: string; icon?: React.ReactNode }) {
  return (
    <div className="card flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      {icon && <div className="grid size-12 place-items-center rounded-full bg-brand-50 text-brand">{icon}</div>}
      <h3 className="text-lg font-semibold">{title}</h3>
      {description && <p className="max-w-md text-sm text-ink">{description}</p>}
    </div>
  );
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function Prose({ html, className }: { html: string; className?: string }) {
  return (
    <div
      className={cn(
        "prose prose-slate max-w-none [--tw-prose-body:var(--color-ink)] [--tw-prose-bullets:var(--color-muted)] prose-headings:font-display prose-headings:text-navy-900 prose-a:text-brand prose-img:rounded-xl prose-p:leading-relaxed",
        className,
      )}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
