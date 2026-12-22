import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { searchContent } from "@/lib/data";
import { stripMarkdown } from "@/lib/markdown";
import { formatDate } from "@/lib/utils";
import { EmptyState, PageHero } from "@/components/site/primitives";
import css from "@/components/site/pages.module.css";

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
  const { posts, pages, docs, albums } = q ? await searchContent(q) : { posts: [], pages: [], docs: [], albums: [] };

  const results = [
    ...pages.filter((p) => PAGE_ROUTES[p.slug]).map((p) => ({ key: `p-${p.id}`, href: PAGE_ROUTES[p.slug], title: p.title, text: stripMarkdown(p.content), meta: "Page" })),
    ...posts.map((p) => ({ key: `n-${p.id}`, href: `/news/${p.slug}`, title: p.title, text: p.excerpt, meta: `News, ${formatDate(p.publishedAt)}` })),
    ...albums.map((a) => ({ key: `a-${a.id}`, href: `/gallery/${a.slug}`, title: a.title, text: a.description ?? "", meta: "Gallery" })),
    ...docs.map((d) => ({ key: `d-${d.id}`, href: d.fileUrl, title: d.title, text: d.category, meta: "Document" })),
  ];

  return (
    <>
      <PageHero title={q ? `Results for “${q}”` : "Search the site"} crumbs={[{ label: "Search" }]} long />
      <section className={css.section}>
        <div className="container-x">
          <form action="/search" className={`${css.searchBox} ${css.narrow} mb-10`}>
            <Search aria-hidden="true" />
            <input type="search" name="q" defaultValue={q} placeholder="Search news, notices, documents" aria-label="Search" />
          </form>
          {q && results.length > 0 && (
            <p className="mb-5 font-semibold">
              {results.length} {results.length === 1 ? "result" : "results"}
            </p>
          )}
          {q && results.length === 0 && <EmptyState title="No results" description="Try different keywords, or browse the news section." />}
          {results.map(({ key, href, title, text, meta }) => (
            <article key={key} className={css.story}>
              <p className={css.meta} style={{ marginTop: 0 }}>{meta}</p>
              <div>
                <h2><Link href={href}>{title}</Link></h2>
                {text && <p className="line-clamp-2">{text}</p>}
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
