import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Newspaper, Search } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { visiblePostWhere } from "@/lib/content";
import { cn } from "@/lib/utils";
import { EmptyState, PageHero } from "@/components/site/primitives";
import { NewsCard } from "@/components/site/NewsCard";

export const metadata: Metadata = { title: "News & Notices", description: "Latest news, notices and press releases from UMKHL Pvt. Ltd." };

const PER_PAGE = 9;

export default async function NewsPage({ searchParams }: { searchParams: Promise<{ category?: string; q?: string; page?: string }> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const q = (sp.q ?? "").trim().slice(0, 100);

  const where: Prisma.PostWhereInput = {
    ...visiblePostWhere(),
    ...(sp.category ? { category: { slug: sp.category } } : {}),
    ...(q ? { OR: [{ title: { contains: q, mode: "insensitive" } }, { excerpt: { contains: q, mode: "insensitive" } }] } : {}),
  };

  const [categories, total, posts] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.post.count({ where }),
    prisma.post.findMany({ where, orderBy: { publishedAt: "desc" }, skip: (page - 1) * PER_PAGE, take: PER_PAGE, include: { category: true } }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));

  const href = (params: Record<string, string | undefined>) => {
    const u = new URLSearchParams();
    const merged = { category: sp.category, q: q || undefined, ...params };
    Object.entries(merged).forEach(([k, v]) => v && u.set(k, v));
    const s = u.toString();
    return s ? `/news?${s}` : "/news";
  };

  return (
    <>
      <PageHero eyebrow="Newsroom" title="News & notices" description="Updates, announcements and press releases from UMKHL and the Mewa Khola Hydroelectric Project." crumbs={[{ label: "News" }]} />
      <section className="section">
        <div className="container-x">
          <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <nav aria-label="Categories" className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
              <ul className="flex gap-2">
                {[{ name: "All", slug: undefined as string | undefined }, ...categories].map((c) => {
                  const active = (sp.category ?? undefined) === c.slug;
                  return (
                    <li key={c.name}>
                      <Link
                        href={href({ category: c.slug, page: undefined })}
                        aria-current={active ? "page" : undefined}
                        className={cn("block whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors", active ? "border-navy-900 bg-navy-900 text-white" : "border-line text-navy-900 hover:border-navy-900")}
                      >
                        {c.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <form action="/news" className="relative w-full md:w-72">
              {sp.category && <input type="hidden" name="category" value={sp.category} />}
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input type="search" name="q" defaultValue={q} placeholder="Search news…" aria-label="Search news" className="input rounded-full pl-10" />
            </form>
          </div>

          {posts.length ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((p, i) => (
                <NewsCard key={p.id} post={p} priority={i < 3} />
              ))}
            </div>
          ) : (
            <EmptyState icon={<Newspaper className="size-5" />} title="No posts found" description={q ? `Nothing matched “${q}”. Try a different search.` : "There are no posts in this category yet."} />
          )}

          {pages > 1 && (
            <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-2">
              <PageLink disabled={page <= 1} href={href({ page: String(page - 1) })} label="Previous page">
                <ChevronLeft className="size-4" />
              </PageLink>
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <Link key={n} href={href({ page: n === 1 ? undefined : String(n) })} aria-current={n === page ? "page" : undefined} className={cn("grid size-10 place-items-center rounded-full text-sm font-semibold", n === page ? "bg-navy-900 text-white" : "text-navy-900 hover:bg-surface")}>
                  {n}
                </Link>
              ))}
              <PageLink disabled={page >= pages} href={href({ page: String(page + 1) })} label="Next page">
                <ChevronRight className="size-4" />
              </PageLink>
            </nav>
          )}
        </div>
      </section>
    </>
  );
}

function PageLink({ disabled, href, label, children }: { disabled: boolean; href: string; label: string; children: React.ReactNode }) {
  if (disabled) return <span className="grid size-10 place-items-center rounded-full text-line" aria-hidden="true">{children}</span>;
  return (
    <Link href={href} aria-label={label} className="grid size-10 place-items-center rounded-full border border-line text-navy-900 hover:border-navy-900">
      {children}
    </Link>
  );
}
