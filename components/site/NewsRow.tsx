import Image from "next/image";
import Link from "next/link";
import { cn, formatDate } from "@/lib/utils";
import css from "./pages.module.css";
import { img } from "@/lib/images";

export type NewsCardPost = {
  slug: string;
  title: string;
  excerpt: string;
  coverUrl: string | null;
  publishedAt: Date | null;
  category: { name: string } | null;
};

/** One news item as a full-width row. The photo column only appears when the post has a cover. */
export function NewsRow({ post, as: Heading = "h2" }: { post: NewsCardPost; as?: "h2" | "h3" }) {
  return (
    <article className={cn(css.story, post.coverUrl && css.storyPhoto)}>
      <div className={css.meta}>
        <time dateTime={post.publishedAt?.toISOString()}>{formatDate(post.publishedAt)}</time>
        {post.category && <strong>{post.category.name}</strong>}
      </div>
      <div>
        <Heading><Link href={`/news/${post.slug}`}>{post.title}</Link></Heading>
        <p>{post.excerpt}</p>
      </div>
      {post.coverUrl && (
        <div className={css.thumb}>
          <Image src={post.coverUrl} alt="" fill sizes="(min-width: 768px) 800px, 100vw" className="object-cover" />
        </div>
      )}
    </article>
  );
}

/** The newest story, shown large with its photo. */
export function NewsLead({ post }: { post: NewsCardPost }) {
  return (
    <article className={css.lead}>
      <div className={css.leadPhoto}>
        <Image src={post.coverUrl || img("headworks-valley.jpg")} alt="" fill priority sizes="(min-width: 768px) 1600px, 300vw" className="object-cover" />
      </div>
      <div>
        <div className={css.meta}>
          <time dateTime={post.publishedAt?.toISOString()}>{formatDate(post.publishedAt)}</time>
          {post.category && <strong>{post.category.name}</strong>}
        </div>
        <h2><Link href={`/news/${post.slug}`}>{post.title}</Link></h2>
        <p>{post.excerpt}</p>
      </div>
    </article>
  );
}
