import "server-only";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { deleteUpload } from "@/lib/storage";
import { slugify } from "@/lib/utils";
import { type Actor, type RawInput, applyFileChange, dateOrNull, type FileChange, notFound, oneOf, orNotFound, record, ServiceError, text, textOrEmpty, textOrNull, uniqueSlug, validate } from "./core";

/* ───────── Categories ───────── */

export const categorySchema = z.object({
  name: text("Name", { min: 2, max: 60 }),
  slug: textOrEmpty(80),
});
export type CategoryInput = z.input<typeof categorySchema> | RawInput;

async function categorySlug(input: { name: string; slug: string }, excludeId?: string) {
  const slug = slugify(input.slug || input.name);
  if (!slug) throw new ServiceError("VALIDATION", "Name must contain letters or numbers.", { name: "Invalid name" });
  const clash = await prisma.category.findFirst({ where: { slug, NOT: excludeId ? { id: excludeId } : undefined } });
  if (clash) throw new ServiceError("CONFLICT", "A category with this slug already exists.", { slug: "Already in use" });
  return slug;
}

export const categories = {
  list: () => prisma.category.findMany({ orderBy: { name: "asc" } }),
  listWithCounts: () => prisma.category.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { posts: true } } } }),
  get: (id: string) => prisma.category.findUnique({ where: { id } }),

  async create(input: CategoryInput, actor: Actor) {
    const data = validate(categorySchema, input);
    const c = await prisma.category.create({ data: { name: data.name, slug: await categorySlug(data) } });
    await record(actor, "created", "Category", c.id);
    return c;
  },

  async update(id: string, input: CategoryInput, actor: Actor) {
    const data = validate(categorySchema, input);
    const slug = await categorySlug(data, id);
    const c = await orNotFound("Category", () => prisma.category.update({ where: { id }, data: { name: data.name, slug } }));
    await record(actor, "updated", "Category", id);
    return c;
  },

  /** Deleting a category keeps its posts; they become uncategorised. */
  async remove(id: string, actor: Actor) {
    await orNotFound("Category", () => prisma.category.delete({ where: { id } }));
    await record(actor, "deleted", "Category", id);
  },
};

/* ───────── Posts ───────── */

export const postSchema = z
  .object({
    title: text("Title", { min: 3, max: 200 }),
    slug: textOrEmpty(200),
    excerpt: z.preprocess((v) => (typeof v === "string" ? v.trim().slice(0, 300) : ""), z.string()),
    content: text("Content", { max: 100000 }),
    status: oneOf(["DRAFT", "PUBLISHED", "SCHEDULED"], "DRAFT"),
    publishedAt: dateOrNull,
    categoryId: textOrNull(40),
    seoTitle: textOrNull(70),
    seoDescription: textOrNull(160),
  })
  // Publishing rules: published posts get "now" if no date is given; scheduled posts need a future date.
  .transform((p) => (p.status === "PUBLISHED" && !p.publishedAt ? { ...p, publishedAt: new Date() } : p))
  .superRefine((p, ctx) => {
    if (p.status === "SCHEDULED" && (!p.publishedAt || p.publishedAt <= new Date()))
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["publishedAt"], message: "Scheduled posts need a future publish date." });
  });
export type PostInput = z.input<typeof postSchema> | RawInput;

/** Posts visible on the public site: published or scheduled, with a publish date that has passed. */
export function visiblePostWhere(): Prisma.PostWhereInput {
  return { status: { in: ["PUBLISHED", "SCHEDULED"] }, publishedAt: { lte: new Date() } };
}

async function postData(input: PostInput, excludeId?: string) {
  const { slug, categoryId, ...data } = validate(postSchema, input);
  if (categoryId && !(await prisma.category.findUnique({ where: { id: categoryId } })))
    throw new ServiceError("VALIDATION", "The selected category no longer exists.", { categoryId: "Unknown category" });
  return {
    ...data,
    categoryId,
    slug: await uniqueSlug(slug || data.title, "post", async (s) => !!(await prisma.post.findFirst({ where: { slug: s, NOT: excludeId ? { id: excludeId } : undefined } }))),
  };
}

export const posts = {
  /** All posts for the admin list, most recently edited first. */
  list: () => prisma.post.findMany({ orderBy: { updatedAt: "desc" }, include: { category: true } }),
  get: (id: string) => prisma.post.findUnique({ where: { id }, include: { category: true } }),

  /** Public listing: visible posts, newest first, with optional category slug and text search. */
  async listVisible({ category, q, skip = 0, take }: { category?: string; q?: string; skip?: number; take?: number } = {}) {
    const where: Prisma.PostWhereInput = {
      ...visiblePostWhere(),
      ...(category ? { category: { slug: category } } : {}),
      ...(q ? { OR: [{ title: { contains: q, mode: "insensitive" } }, { excerpt: { contains: q, mode: "insensitive" } }] } : {}),
    };
    const [total, items] = await Promise.all([
      prisma.post.count({ where }),
      prisma.post.findMany({ where, orderBy: { publishedAt: "desc" }, skip, take, include: { category: true } }),
    ]);
    return { total, posts: items };
  },

  getVisibleBySlug: (slug: string) =>
    prisma.post.findFirst({ where: { slug, ...visiblePostWhere() }, include: { category: true, author: { select: { name: true } } } }),

  async create(input: PostInput, actor: Actor, cover?: FileChange) {
    const data = await postData(input);
    const upload = await applyFileChange(null, cover, "image");
    const post = await prisma.post.create({ data: { ...data, coverUrl: upload?.url ?? null, authorId: actor.id } });
    await record(actor, "created", "Post", post.id);
    return post;
  },

  async update(id: string, input: PostInput, actor: Actor, cover?: FileChange) {
    const existing = await prisma.post.findUnique({ where: { id } });
    if (!existing) throw notFound("Post");
    const data = await postData(input, id);
    const upload = await applyFileChange(existing.coverUrl, cover, "image");
    const post = await prisma.post.update({ where: { id }, data: { ...data, ...(upload !== undefined && { coverUrl: upload?.url ?? null }) } });
    await record(actor, "updated", "Post", id);
    return post;
  },

  async remove(id: string, actor: Actor) {
    const post = await orNotFound("Post", () => prisma.post.delete({ where: { id } }));
    await deleteUpload(post.coverUrl);
    await record(actor, "deleted", "Post", id);
  },
};
