import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileText, Images, Newspaper, Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { visiblePostWhere } from "@/lib/content";
import { stripMarkdown } from "@/lib/markdown";
import { formatDate } from "@/lib/utils";
import { EmptyState, PageHero } from "@/components/site/primitives";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

const PAGE_ROUTES: Record<string, string> = {
  about: "/about",
  vision: "/about",
  mission: "/about",
  project: "/project",
  "privacy-policy": "/privacy-policy",
  terms: "/terms",
};

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim().slice(0, 100);
  const contains = { contains: q, mode: "insensitive" as const };

  const [posts, pages, docs, albums] = q
    ? await Promise.all([
        prisma.post.findMany({ where: { ...visiblePostWhere(), OR: [{ title: contains }, { excerpt: contains }, { content: contains }] }, orderBy: { publishedAt: "desc" }, take: 20 }),
        prisma.page.findMany({ where: { OR: [{ title: contains }, { content: contains }] }, take: 10 }),
        prisma.document.findMany({ where: { OR: [{ title: contains }, { category: contains }] }, take: 10 }),
        prisma.album.findMany({ where: { published: true, OR: [{ title: contains }, { description: contains }] }, take: 10 }),
      ])
    : [[], [], [], []];

  const results = [
    ...pages.filter((p) => PAGE_ROUTES[p.slug]).map((p) => ({ key: `p-${p.id}`, href: PAGE_ROUTES[p.slug], title: p.title, text: stripMarkdown(p.content), meta: "Page", Icon: FileText })),
    ...posts.map((p) => ({ key: `n-${p.id}`, href: `/news/${p.slug}`, title: p.title, text: p.excerpt, meta: `News · ${formatDate(p.publishedAt)}`, Icon: Newspaper })),
    ...albums.map((a) => ({ key: `a-${a.id}`, href: `/gallery/${a.slug}`, title: a.title, text: a.description ?? "", meta: "Gallery", Icon: Images })),
    ...docs.map((d) => ({ key: `d-${d.id}`, href: d.fileUrl, title: d.title, text: d.category, meta: "Document", Icon: FileText })),
  ];

  return (
    <>
      <PageHero eyebrow="Search" title={q ? `Results for “${q}”` : "Search the site"} crumbs={[{ label: "Search" }]} image={null} />
      <section className="section">
        <div className="container-x max-w-3xl">
          <form action="/search" className="relative mb-10">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input type="search" name="q" defaultValue={q} placeholder="Search news, notices, documents…" aria-label="Search" className="input h-14 rounded-full pl-12 text-base" />
          </form>
          {q && (
            <p className="mb-6 text-sm text-muted">
              {results.length} {results.length === 1 ? "result" : "results"}
            </p>
          )}
          {q && results.length === 0 && <EmptyState icon={<Search className="size-5" />} title="No results" description="Try different keywords, or browse the news section." />}
          <ul className="space-y-3">
            {results.map(({ key, href, title, text, meta, Icon }) => (
              <li key={key}>
                <Link href={href} className="group card flex items-start gap-4 p-5 transition-shadow hover:shadow-[var(--shadow-soft)]">
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-surface text-navy-900"><Icon className="size-4" aria-hidden="true" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs text-muted">{meta}</span>
                    <span className="mt-0.5 block font-semibold text-navy-900 group-hover:text-brand">{title}</span>
                    {text && <span className="mt-1 line-clamp-2 block text-sm text-muted">{text}</span>}
                  </span>
                  <ArrowRight className="mt-3 size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
