import "server-only";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { deleteUpload, saveUpload, UploadError } from "@/lib/storage";
import { youtubeId } from "@/lib/utils";
import { type Actor, type RawInput, applyFileChange, dateOrNull, flag, nextOrder, notFound, order, orNotFound, record, ServiceError, text, textOrEmpty, textOrNull, uniqueSlug, validate } from "./core";

/* ───────── Albums ───────── */

export const albumSchema = z.object({
  title: text("Title", { max: 120 }),
  slug: textOrEmpty(120),
  description: textOrNull(2000),
  dateLabel: textOrEmpty(40),
  order,
  published: flag(true),
});
export type AlbumInput = z.input<typeof albumSchema> | RawInput;

const albumSlug = (base: string, excludeId?: string) =>
  uniqueSlug(base, "album", async (s) => !!(await prisma.album.findFirst({ where: { slug: s, NOT: excludeId ? { id: excludeId } : undefined } })));

export const albums = {
  /** Admin list with item counts and the first image as a thumbnail. */
  list: () =>
    prisma.album.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      include: { _count: { select: { media: true } }, media: { where: { type: "IMAGE" }, take: 1, orderBy: { order: "asc" } } },
    }),
  listPublished: () =>
    prisma.album.findMany({
      where: { published: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      include: { _count: { select: { media: true } }, media: { where: { type: "IMAGE" }, take: 1, orderBy: { order: "asc" } } },
    }),
  get: (id: string) => prisma.album.findUnique({ where: { id }, include: { media: { orderBy: { order: "asc" } } } }),
  getPublishedBySlug: (slug: string) => prisma.album.findFirst({ where: { slug, published: true }, include: { media: { orderBy: { order: "asc" } } } }),

  async create(input: AlbumInput, actor: Actor) {
    const { slug, order: o, ...data } = validate(albumSchema, input);
    const album = await prisma.album.create({
      data: { ...data, slug: await albumSlug(slug || data.title), order: o ?? (await nextOrder(prisma.album.aggregate({ _max: { order: true } }))) },
    });
    await record(actor, "created", "Album", album.id);
    return album;
  },

  async update(id: string, input: AlbumInput, actor: Actor) {
    const { slug, order: o, ...data } = validate(albumSchema, input);
    const album = await orNotFound("Album", async () =>
      prisma.album.update({ where: { id }, data: { ...data, slug: await albumSlug(slug || data.title, id), ...(o !== undefined && { order: o }) } }),
    );
    await record(actor, "updated", "Album", id);
    return album;
  },

  /** Deletes the album, its media records (cascade) and their uploaded files. */
  async remove(id: string, actor: Actor) {
    const media = await prisma.media.findMany({ where: { albumId: id } });
    await orNotFound("Album", () => prisma.album.delete({ where: { id } }));
    await Promise.all(media.map((m) => deleteUpload(m.url)));
    await record(actor, "deleted", "Album", id);
  },

  /** Uses one of the album's own images as its cover. */
  async setCover(albumId: string, url: string, actor: Actor) {
    const item = await prisma.media.findFirst({ where: { albumId, url, type: "IMAGE" } });
    if (!item) throw new ServiceError("VALIDATION", "The cover must be an image from this album.");
    await prisma.album.update({ where: { id: albumId }, data: { coverUrl: url } });
    await record(actor, "set cover of", "Album", albumId);
  },
};

/* ───────── Media items (photos & YouTube videos inside an album) ───────── */

export const mediaUpdateSchema = z.object({ caption: textOrNull(300), order });
export type MediaUpdateInput = z.input<typeof mediaUpdateSchema> | RawInput;

export const media = {
  /**
   * Adds uploaded photos and/or one YouTube video to the end of an album.
   * Photos uploaded before a failing file are kept; the error says how many made it.
   */
  async add(albumId: string, { photos = [], videoUrl, caption }: { photos?: File[]; videoUrl?: string; caption?: string }, actor: Actor) {
    if (!(await prisma.album.findUnique({ where: { id: albumId } }))) throw notFound("Album");
    const files = photos.filter((f) => f.size > 0);
    const video = videoUrl?.trim() ?? "";
    if (!files.length && !video) throw new ServiceError("VALIDATION", "Choose photos or enter a YouTube URL.");
    if (video && !youtubeId(video)) throw new ServiceError("VALIDATION", "That doesn't look like a valid YouTube URL.", { videoUrl: "Invalid URL" });
    const cap = caption?.trim() || null;

    let next = await nextOrder(prisma.media.aggregate({ where: { albumId }, _max: { order: true } }));
    let added = 0;
    for (const f of files) {
      try {
        const { url } = await saveUpload(f, "image");
        await prisma.media.create({ data: { albumId, url, type: "IMAGE", caption: cap, order: next++ } });
        added++;
      } catch (e) {
        if (e instanceof UploadError) throw new ServiceError("VALIDATION", `${e.message} (${added} file(s) uploaded before the error)`);
        throw e;
      }
    }
    if (video) {
      await prisma.media.create({ data: { albumId, url: video, type: "VIDEO", caption: cap, order: next++ } });
      added++;
    }
    await record(actor, "added media to", "Album", albumId);
    return added;
  },

  async update(id: string, input: MediaUpdateInput, actor: Actor) {
    const { order: o, ...data } = validate(mediaUpdateSchema, input);
    const m = await orNotFound("Media item", () => prisma.media.update({ where: { id }, data: { ...data, ...(o !== undefined && { order: o }) } }));
    await record(actor, "updated media in", "Album", m.albumId);
    return m;
  },

  /** Removes the item and its file; clears the album cover if it was this image. */
  async remove(id: string, actor: Actor) {
    const m = await orNotFound("Media item", () => prisma.media.delete({ where: { id } }));
    await deleteUpload(m.url);
    await prisma.album.updateMany({ where: { id: m.albumId, coverUrl: m.url }, data: { coverUrl: null } });
    await record(actor, "deleted media from", "Album", m.albumId);
    return m;
  },
};

/* ───────── Documents (downloads) ───────── */

export const documentSchema = z.object({
  title: text("Title", { max: 200 }),
  category: z.preprocess((v) => (typeof v === "string" && v.trim() ? v.trim() : "General"), z.string().max(60)),
  publishedAt: dateOrNull,
});
export type DocumentInput = z.input<typeof documentSchema> | RawInput;

export const documents = {
  list: () => prisma.document.findMany({ orderBy: { publishedAt: "desc" } }),
  get: (id: string) => prisma.document.findUnique({ where: { id } }),

  /** A new document needs a file. */
  async create(input: DocumentInput, file: File | null, actor: Actor) {
    const { publishedAt, ...data } = validate(documentSchema, input);
    if (!file || file.size === 0) throw new ServiceError("VALIDATION", "Please choose a file to upload.", { file: "Required" });
    const upload = await applyFileChange(null, { file }, "document");
    const doc = await prisma.document.create({
      data: { ...data, publishedAt: publishedAt ?? new Date(), fileUrl: upload!.url, fileSize: upload!.size, mimeType: upload!.mimeType },
    });
    await record(actor, "uploaded", "Document", doc.id);
    return doc;
  },

  /** Updates details; a new file (optional) replaces the old one. */
  async update(id: string, input: DocumentInput, file: File | null, actor: Actor) {
    const { publishedAt, ...data } = validate(documentSchema, input);
    const existing = await prisma.document.findUnique({ where: { id } });
    if (!existing) throw notFound("Document");
    const upload = await applyFileChange(existing.fileUrl, { file }, "document");
    const doc = await prisma.document.update({
      where: { id },
      data: { ...data, publishedAt: publishedAt ?? existing.publishedAt, ...(upload && { fileUrl: upload.url, fileSize: upload.size, mimeType: upload.mimeType }) },
    });
    await record(actor, "updated", "Document", id);
    return doc;
  },

  async remove(id: string, actor: Actor) {
    const doc = await orNotFound("Document", () => prisma.document.delete({ where: { id } }));
    await deleteUpload(doc.fileUrl);
    await record(actor, "deleted", "Document", id);
  },
};
