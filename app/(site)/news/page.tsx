import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { getCategories, getPosts } from "@/lib/data";
import { EmptyState, PageHero } from "@/components/site/primitives";
import { NewsLead, NewsRow } from "@/components/site/NewsRow";
import home from "@/components/site/home/home.module.css";
import css from "@/components/site/pages.module.css";

export const metadata: Metadata = { title: "News & Notices", description: "Latest news, notices and press releases from UMKHL Pvt. Ltd." };

const PER_PAGE = 9;

export default async function NewsPage({ searchParams }: { searchParams: Promise<{ category?: string; q?: string; page?: string }> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const q = (sp.q ?? "").trim().slice(0, 100);

  const [categories, { total, posts }] = await Promise.all([
    getCategories(),
    getPosts({ category: sp.category, q, skip: (page - 1) * PER_PAGE, take: PER_PAGE }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));

  const href = (params: Record<string, string | undefined>) => {
    const u = new URLSearchParams();
    const merged = { category: sp.category, q: q || undefined, ...params };
    Object.entries(merged).forEach(([k, v]) => v && u.set(k, v));
    const s = u.toString();
    return s ? `/news?${s}` : "/news";
  };

  // The newest story leads the plain first page; filtered, searched and later pages are a straight list.
  const featured = page === 1 && !q && !sp.category ? posts[0] : undefined;
  const list = featured ? posts.slice(1) : posts;

  return (
    <>
      <PageHero title="News and notices" description="Updates, announcements and press releases from UMKHL and the Mewa Khola Hydroelectric Project." crumbs={[{ label: "News" }]} scene="grid" />
      <section className={css.section}>
        <div className="container-x">
          <div className={css.toolbar}>
            <nav aria-label="Categories">
              <ul className={css.filters}>
                {[{ name: "All", slug: undefined as string | undefined }, ...categories].map((c) => (
                  <li key={c.name}>
                    <Link href={href({ category: c.slug, page: undefined })} aria-current={(sp.category ?? undefined) === c.slug ? "page" : undefined} className={`block ${css.filter}`}>
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <form action="/news" className={css.searchBox}>
              {sp.category && <input type="hidden" name="category" value={sp.category} />}
              <Search aria-hidden="true" />
              <input type="search" name="q" defaultValue={q} placeholder="Search news" aria-label="Search news" />
            </form>
          </div>

          {featured && <NewsLead post={featured} />}
          {list.map((p) => (
            <NewsRow key={p.id} post={p} />
          ))}
          {posts.length === 0 && (
            <EmptyState title="No posts found" description={q ? `Nothing matched “${q}”. Try a different search.` : "There are no posts in this category yet."}>
              <Link href="/news" className={home.textLink}>See all news</Link>
            </EmptyState>
          )}

          {pages > 1 && (
            <nav aria-label="Pagination" className={css.pages}>
              {page > 1 && <Link href={href({ page: page === 2 ? undefined : String(page - 1) })} className={css.filter}>Previous</Link>}
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <Link key={n} href={href({ page: n === 1 ? undefined : String(n) })} aria-label={`Page ${n}`} aria-current={n === page ? "page" : undefined} className={css.filter}>
                  {n}
                </Link>
              ))}
              {page < pages && <Link href={href({ page: String(page + 1) })} className={css.filter}>Next</Link>}
            </nav>
          )}
        </div>
      </section>
    </>
  );
}
