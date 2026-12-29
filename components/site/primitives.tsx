import Link from "next/link";
import { cn } from "@/lib/utils";
import { Terrain, type Scene } from "./Terrain";
import home from "./home/home.module.css";
import css from "./pages.module.css";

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

export function SectionHeading({ title, description, id }: { title: string; description?: string; id?: string }) {
  return (
    <div className="mb-8 lg:mb-10">
      <h2 id={id} className={home.h2}>{title}</h2>
      {description && <p className={home.lead}>{description}</p>}
    </div>
  );
}

/** Page title on a light sky, above the terrain shared with the home page. `long` suits article headlines. */
export function PageHero({
  title,
  description,
  crumbs = [],
  scene = "quiet",
  long = false,
}: {
  title: string;
  description?: string;
  crumbs?: { label: string; href?: string }[];
  scene?: Scene;
  long?: boolean;
}) {
  // Full trail from Home to this page. The last item is the current page: plain text, marked aria-current.
  const trail = [{ label: "Home", href: "/" }, ...crumbs];
  return (
    <header className={css.hero}>
      <div className={cn("container-x", css.heroInner)}>
        <nav aria-label="Breadcrumb">
          <ol className={css.crumbs}>
            {trail.map((c, i) => {
              const current = i === trail.length - 1;
              return (
                <li key={`${i}-${c.label}`}>
                  {i > 0 && <span aria-hidden="true">/</span>}
                  {current || !c.href ? (
                    <span aria-current={current ? "page" : undefined} className={css.crumbCurrent}>{c.label}</span>
                  ) : (
                    <Link href={c.href}>{c.label}</Link>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
        <h1 className={cn(css.title, long && css.titleLong)}>{title}</h1>
        {description && <p className={css.heroText}>{description}</p>}
      </div>
      <Terrain scene={scene} />
    </header>
  );
}

export function EmptyState({ title, description, children }: { title: string; description?: string; children?: React.ReactNode }) {
  return (
    <div className={css.empty}>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      {children && <div className="mt-5">{children}</div>}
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
        "prose prose-slate max-w-none [--tw-prose-body:var(--color-ink)] [--tw-prose-bold:var(--color-navy-900)] [--tw-prose-bullets:var(--color-muted)] prose-headings:font-display prose-headings:text-navy-900 prose-a:text-brand prose-img:rounded-xl prose-p:leading-relaxed",
        className,
      )}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
