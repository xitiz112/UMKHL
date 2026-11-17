import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { WaveLines } from "./primitives";

export type NewsCardPost = {
  slug: string;
  title: string;
  excerpt: string;
  coverUrl: string | null;
  publishedAt: Date | null;
  category: { name: string } | null;
};

export function NewsCard({ post, priority = false }: { post: NewsCardPost; priority?: boolean }) {
  return (
    <article className="group card relative flex h-full flex-col overflow-hidden transition-shadow duration-300 hover:shadow-[var(--shadow-lift)]">
      <div className="relative aspect-[16/10] overflow-hidden bg-navy-900">
        {post.coverUrl ? (
          <Image src={post.coverUrl} alt="" fill sizes="(min-width: 1024px) 380px, (min-width: 768px) 50vw, 100vw" priority={priority} className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-navy-800 to-navy-950">
            <WaveLines className="absolute inset-0 h-full w-full text-brand/50" />
          </div>
        )}
        {post.category && (
          <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-wider text-navy-900">
            {post.category.name}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <time className="text-xs font-medium text-muted" dateTime={post.publishedAt?.toISOString()}>{formatDate(post.publishedAt)}</time>
        <h3 className="mt-2 line-clamp-2 text-lg font-semibold leading-snug">
          <Link href={`/news/${post.slug}`} className="after:absolute after:inset-0">{post.title}</Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-ink">{post.excerpt}</p>
        <span className="mt-auto inline-flex items-center gap-1 pt-5 text-sm font-semibold text-brand">
          Read more <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </div>
    </article>
  );
}
