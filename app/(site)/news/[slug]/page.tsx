import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getPost as getPostBySlug, getRelatedPosts } from "@/lib/data";
import { renderMarkdown } from "@/lib/markdown";
import { formatDate, siteUrl } from "@/lib/utils";
import { JsonLd, PageHero, Prose } from "@/components/site/primitives";
import { NewsRow } from "@/components/site/NewsRow";
import { ShareButtons } from "@/components/site/ShareButtons";
import home from "@/components/site/home/home.module.css";
import css from "@/components/site/pages.module.css";

export const revalidate = 300;

async function getPost(slug: string) {
  return getPostBySlug(slug);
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

  const related = await getRelatedPosts(post);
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
        <PageHero
          long
          title={post.title}
          description={post.excerpt}
          crumbs={[
            { label: "News", href: "/news" },
            ...(post.category && post.category.slug !== "news" ? [{ label: post.category.name, href: `/news?category=${post.category.slug}` }] : []),
            { label: post.title },
          ]}
        />

        <div className={css.section}>
          <div className="container-x">
            <div className={css.narrow}>
              {post.coverUrl && (
                <div className={css.articleCover}>
                  <Image src={post.coverUrl} alt="" fill priority sizes="(min-width: 768px) 1600px, 300vw" className="object-cover" />
                </div>
              )}
              <p className="mb-6 font-semibold">
                Published <time dateTime={post.publishedAt?.toISOString()}>{formatDate(post.publishedAt)}</time>
              </p>
              <Prose html={renderMarkdown(post.content)} className="prose-lg" />
              <div className={css.share}>
                <p>Share this article</p>
                <ShareButtons url={url} title={post.title} />
              </div>
            </div>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className={`${css.section} ${css.mist}`} aria-labelledby="related-heading">
          <div className="container-x">
            <h2 id="related-heading" className={`${home.h2} mb-8`}>Related news</h2>
            {related.map((p) => (
              <NewsRow key={p.id} post={p} as="h3" />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
