import type { MetadataRoute } from "next";
import { getSitemapEntries } from "@/lib/data";
import { siteUrl } from "@/lib/utils";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const statics = ["", "/about", "/about/team", "/project", "/news", "/gallery", "/downloads", "/contact", "/privacy-policy", "/terms"].map((p) => ({
    url: `${siteUrl}${p}`,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.7,
  }));
  try {
    const { posts, albums } = await getSitemapEntries();
    return [
      ...statics,
      ...posts.map((p) => ({ url: `${siteUrl}/news/${p.slug}`, lastModified: p.updatedAt, priority: 0.6 })),
      ...albums.map((a) => ({ url: `${siteUrl}/gallery/${a.slug}`, lastModified: a.createdAt, priority: 0.5 })),
    ];
  } catch {
    return statics;
  }
}
