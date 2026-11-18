/**
 * Public site content: STATIC MODE.
 *
 * Every public page reads its content through this module. For now it serves the snapshot in
 * `content/site-content.json` (exported from the database), so the site renders without a database.
 * To switch back to the database later, re-implement these functions with Prisma queries;
 * the pages themselves don't need to change.
 */
import type { Album, Category, Document, KeyFeature, Media, Milestone, Page, Partner, Post, SalientFeature, Stat, TeamMember } from "@prisma/client";
import raw from "@/content/site-content.json";

type PostWithRelations = Post & { category: Category | null; author: { name: string } | null };
type AlbumWithMedia = Album & { media: Media[] };

// JSON stores dates as strings; turn ISO date fields back into Date objects so pages can use them as before.
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;
function revive<T>(value: unknown): T {
  return JSON.parse(JSON.stringify(value), (_k, v) => (typeof v === "string" && ISO.test(v) ? new Date(v) : v)) as T;
}

const db = {
  pages: revive<Page[]>(raw.pages),
  stats: revive<Stat[]>(raw.stats),
  keyFeatures: revive<KeyFeature[]>(raw.keyFeatures),
  partners: revive<Partner[]>(raw.partners),
  salientFeatures: revive<SalientFeature[]>(raw.salientFeatures),
  milestones: revive<Milestone[]>(raw.milestones),
  teamMembers: revive<TeamMember[]>(raw.teamMembers),
  categories: revive<Category[]>(raw.categories),
  posts: revive<(Post & { author: { name: string } | null })[]>(raw.posts),
  albums: revive<AlbumWithMedia[]>(raw.albums),
  documents: revive<Document[]>(raw.documents),
};

const byOrder = <T extends { order: number }>(a: T, b: T) => a.order - b.order;
const newestFirst = (a: Post, b: Post) => (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0);
const has = (text: string | null | undefined, q: string) => (text ?? "").toLowerCase().includes(q.toLowerCase());
const withCategory = (p: Post & { author?: { name: string } | null }): PostWithRelations => ({
  ...p,
  author: p.author ?? null,
  category: db.categories.find((c) => c.id === p.categoryId) ?? null,
});

/* ───────── Pages ───────── */
export async function getPage(slug: string) {
  return db.pages.find((p) => p.slug === slug) ?? null;
}

/* ───────── Home / project ───────── */
export async function getStats(limit?: number) {
  return [...db.stats].sort(byOrder).slice(0, limit);
}
export async function getKeyFeatures(limit?: number) {
  return [...db.keyFeatures].sort(byOrder).slice(0, limit);
}
export async function getSalientFeatures() {
  return [...db.salientFeatures].sort(byOrder);
}
export async function getMilestones() {
  return [...db.milestones].sort(byOrder);
}
export async function getActivePartners() {
  return db.partners.filter((p) => p.active).sort(byOrder);
}
export async function getActiveTeamMembers() {
  return db.teamMembers.filter((m) => m.active).sort(byOrder);
}

/* ───────── News ───────── */
function visiblePosts() {
  const now = Date.now();
  return db.posts
    .filter((p) => (p.status === "PUBLISHED" || p.status === "SCHEDULED") && p.publishedAt && p.publishedAt.getTime() <= now)
    .sort(newestFirst);
}

export async function getCategories() {
  return [...db.categories].sort((a, b) => a.name.localeCompare(b.name));
}

/** Visible posts, newest first, optionally filtered by category slug and a title/excerpt search. */
export async function getPosts({ category, q, skip = 0, take }: { category?: string; q?: string; skip?: number; take?: number } = {}) {
  const cat = category ? db.categories.find((c) => c.slug === category) : undefined;
  const all = visiblePosts()
    .filter((p) => !category || (cat && p.categoryId === cat.id))
    .filter((p) => !q || has(p.title, q) || has(p.excerpt, q));
  return { total: all.length, posts: all.slice(skip, take === undefined ? undefined : skip + take).map(withCategory) };
}

export async function getPost(slug: string) {
  const p = visiblePosts().find((x) => x.slug === slug);
  return p ? withCategory(p) : null;
}

export async function getRelatedPosts(post: Post, take = 3) {
  return visiblePosts()
    .filter((p) => p.id !== post.id && (!post.categoryId || p.categoryId === post.categoryId))
    .slice(0, take)
    .map(withCategory);
}

/* ───────── Gallery & downloads ───────── */
function publishedAlbums() {
  return db.albums.filter((a) => a.published).sort((a, b) => a.order - b.order || b.createdAt.getTime() - a.createdAt.getTime());
}

export async function getAlbums() {
  return publishedAlbums().map((a) => ({
    ...a,
    _count: { media: a.media.length },
    media: [...a.media].sort(byOrder).filter((m) => m.type === "IMAGE").slice(0, 1),
  }));
}

export async function getAlbum(slug: string) {
  const a = publishedAlbums().find((x) => x.slug === slug);
  return a ? { ...a, media: [...a.media].sort(byOrder) } : null;
}

export async function getDocuments() {
  return [...db.documents].sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());
}

/* ───────── Search ───────── */
export async function searchContent(q: string) {
  return {
    posts: visiblePosts().filter((p) => has(p.title, q) || has(p.excerpt, q) || has(p.content, q)).slice(0, 20),
    pages: db.pages.filter((p) => has(p.title, q) || has(p.content, q)).slice(0, 10),
    docs: db.documents.filter((d) => has(d.title, q) || has(d.category, q)).slice(0, 10),
    albums: publishedAlbums().filter((a) => has(a.title, q) || has(a.description, q)).slice(0, 10),
  };
}

/* ───────── Sitemap ───────── */
export async function getSitemapEntries() {
  return {
    posts: visiblePosts().map((p) => ({ slug: p.slug, updatedAt: p.updatedAt })),
    albums: publishedAlbums().map((a) => ({ slug: a.slug, createdAt: a.createdAt })),
  };
}
