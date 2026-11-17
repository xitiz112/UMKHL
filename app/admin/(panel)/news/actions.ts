"use server";

import { prisma } from "@/lib/prisma";
import { audit, requireUser } from "@/lib/auth";
import { bool, done, fail, str } from "@/lib/admin";
import { deleteUpload, fileFrom, saveUpload, UploadError } from "@/lib/storage";
import { slugify } from "@/lib/utils";
import type { PostStatus } from "@prisma/client";

async function uniqueSlug(base: string, excludeId?: string) {
  const root = slugify(base) || "post";
  let slug = root;
  for (let i = 2; await prisma.post.findFirst({ where: { slug, NOT: excludeId ? { id: excludeId } : undefined } }); i++) slug = `${root}-${i}`;
  return slug;
}

export async function savePost(fd: FormData) {
  const user = await requireUser();
  const id = str(fd, "id") || undefined;
  const back = id ? `/admin/news/${id}` : "/admin/news/new";

  const title = str(fd, "title");
  const content = str(fd, "content");
  if (title.length < 3) fail(back, "Title must be at least 3 characters.");
  if (!content) fail(back, "Content is required.");

  const status = (["DRAFT", "PUBLISHED", "SCHEDULED"].includes(str(fd, "status")) ? str(fd, "status") : "DRAFT") as PostStatus;
  const dateRaw = str(fd, "publishedAt");
  let publishedAt: Date | null = dateRaw ? new Date(dateRaw) : null;
  if (publishedAt && isNaN(publishedAt.getTime())) publishedAt = null;
  if (status === "PUBLISHED" && !publishedAt) publishedAt = new Date();
  if (status === "SCHEDULED" && (!publishedAt || publishedAt <= new Date())) fail(back, "Scheduled posts need a future publish date.");

  const existing = id ? await prisma.post.findUnique({ where: { id } }) : null;
  let coverUrl = existing?.coverUrl ?? null;
  const file = fileFrom(fd, "cover");
  try {
    if (file) {
      await deleteUpload(coverUrl);
      coverUrl = (await saveUpload(file, "image")).url;
    } else if (bool(fd, "removeCover")) {
      await deleteUpload(coverUrl);
      coverUrl = null;
    }
  } catch (e) {
    if (e instanceof UploadError) fail(back, e.message);
    throw e;
  }

  const data = {
    title,
    slug: await uniqueSlug(str(fd, "slug") || title, id),
    excerpt: str(fd, "excerpt").slice(0, 300),
    content,
    coverUrl,
    status,
    publishedAt,
    categoryId: str(fd, "categoryId") || null,
    seoTitle: str(fd, "seoTitle") || null,
    seoDescription: str(fd, "seoDescription") || null,
  };

  const post = id ? await prisma.post.update({ where: { id }, data }) : await prisma.post.create({ data: { ...data, authorId: user.id } });
  await audit(user.id, id ? "updated" : "created", "Post", post.id);
  done(`/admin/news/${post.id}`, status === "PUBLISHED" ? "Post published" : "Post saved");
}

export async function deletePost(fd: FormData) {
  const user = await requireUser();
  const id = str(fd, "id");
  const post = await prisma.post.delete({ where: { id } }).catch(() => null);
  if (post) {
    await deleteUpload(post.coverUrl);
    await audit(user.id, "deleted", "Post", id);
  }
  done("/admin/news", "Post deleted");
}
