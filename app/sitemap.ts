import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { visiblePostWhere } from "@/lib/content";
import { siteUrl } from "@/lib/utils";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const statics = ["", "/about", "/about/team", "/project", "/news", "/gallery", "/downloads", "/contact", "/privacy-policy", "/terms"].map((p) => ({
    url: `${siteUrl}${p}`,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.7,
  }));
  try {
    const [posts, albums] = await Promise.all([
      prisma.post.findMany({ where: visiblePostWhere(), select: { slug: true, updatedAt: true } }),
      prisma.album.findMany({ where: { published: true }, select: { slug: true, createdAt: true } }),
    ]);
    return [
      ...statics,
      ...posts.map((p) => ({ url: `${siteUrl}/news/${p.slug}`, lastModified: p.updatedAt, priority: 0.6 })),
      ...albums.map((a) => ({ url: `${siteUrl}/gallery/${a.slug}`, lastModified: a.createdAt, priority: 0.5 })),
    ];
  } catch {
    return statics;
  }
}
