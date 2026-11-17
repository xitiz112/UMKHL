import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { visiblePostWhere } from "@/lib/content";
import { renderMarkdown } from "@/lib/markdown";
import { formatDate, siteUrl } from "@/lib/utils";
import { JsonLd, Prose, WaveLines } from "@/components/site/primitives";
import { NewsCard } from "@/components/site/NewsCard";
import { ShareButtons } from "@/components/site/ShareButtons";

export const revalidate = 300;

async function getPost(slug: string) {
  return prisma.post.findFirst({ where: { slug, ...visiblePostWhere() }, include: { category: true, author: { select: { name: true } } } });
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Not found" };
  return {
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    alternates: { canonical: `/news/${post.slug}` },
    openGraph: { type: "article", title: post.title, description: post.excerpt, publishedTime: post.publishedAt?.toISOString(), images: post.coverUrl ? [post.coverUrl] : undefined },
  };
}

export default async function NewsDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const related = await prisma.post.findMany({
    where: { ...visiblePostWhere(), id: { not: post.id }, ...(post.categoryId ? { categoryId: post.categoryId } : {}) },
    orderBy: { publishedAt: "desc" },
    take: 3,
    include: { category: true },
  });
  const url = `${siteUrl}/news/${post.slug}`;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "NewsArticle",
          headline: post.title,
          description: post.excerpt,
          datePublished: post.publishedAt?.toISOString(),
          dateModified: post.updatedAt.toISOString(),
          image: post.coverUrl ? [`${siteUrl}${post.coverUrl}`] : undefined,
          publisher: { "@type": "Organization", name: "UMKHL Pvt. Ltd.", logo: { "@type": "ImageObject", url: `${siteUrl}/logo.png` } },
          mainEntityOfPage: url,
        }}
      />
      <article>
        <header className="relative isolate overflow-hidden bg-navy-950 pb-16 pt-36 text-white md:pt-44">
          <WaveLines className="absolute -bottom-10 left-0 -z-10 h-64 w-full text-brand/30" />
          <div className="container-x max-w-3xl">
            <Link href="/news" className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white">
              <ArrowLeft className="size-4" aria-hidden="true" /> All news
            </Link>
            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-white/60">
              {post.category && (
                <Link href={`/news?category=${post.category.slug}`} className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white hover:bg-white/20">
                  {post.category.name}
                </Link>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-4" aria-hidden="true" />
                <time dateTime={post.publishedAt?.toISOString()}>{formatDate(post.publishedAt)}</time>
              </span>
            </div>
            <h1 className="mt-5 text-3xl font-bold text-white md:text-5xl">{post.title}</h1>
            {post.excerpt && <p className="mt-5 text-lg text-white/70">{post.excerpt}</p>}
          </div>
        </header>

        <div className="container-x max-w-3xl py-12 md:py-16">
          {post.coverUrl && (
            <div className="relative -mt-24 mb-12 aspect-[16/9] overflow-hidden rounded-2xl shadow-[var(--shadow-lift)] md:-mt-28">
              <Image src={post.coverUrl} alt="" fill priority sizes="(min-width: 768px) 720px, 100vw" className="object-cover" />
            </div>
          )}
          <Prose html={renderMarkdown(post.content)} className="prose-lg" />
          <div className="mt-12 flex flex-col gap-4 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted">Share this article</p>
            <ShareButtons url={url} title={post.title} />
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="section bg-surface">
          <div className="container-x">
            <h2 className="mb-8 text-2xl font-bold">Related news</h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <NewsCard key={p.id} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
