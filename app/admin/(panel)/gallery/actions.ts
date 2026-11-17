"use server";

import { prisma } from "@/lib/prisma";
import { audit, requireUser } from "@/lib/auth";
import { bool, done, fail, num, str } from "@/lib/admin";
import { deleteUpload, saveUpload, UploadError } from "@/lib/storage";
import { slugify, youtubeId } from "@/lib/utils";

export async function saveAlbum(fd: FormData) {
  const user = await requireUser();
  const id = str(fd, "id");
  const back = id ? `/admin/gallery/${id}` : "/admin/gallery";
  const title = str(fd, "title");
  if (!title) fail(back, "Title is required.");
  let slug = slugify(str(fd, "slug") || title) || "album";
  for (let i = 2; await prisma.album.findFirst({ where: { slug, NOT: id ? { id } : undefined } }); i++) slug = `${slugify(title)}-${i}`;
  const data = { title, slug, description: str(fd, "description") || null, dateLabel: str(fd, "dateLabel"), order: num(fd, "order"), published: bool(fd, "published") };
  const album = id ? await prisma.album.update({ where: { id }, data }) : await prisma.album.create({ data });
  await audit(user.id, id ? "updated" : "created", "Album", album.id);
  done(`/admin/gallery/${album.id}`, id ? "Album saved" : "Album created. Now add photos.");
}

export async function deleteAlbum(fd: FormData) {
  const user = await requireUser();
  const id = str(fd, "id");
  const media = await prisma.media.findMany({ where: { albumId: id } });
  await prisma.album.delete({ where: { id } }).catch(() => null);
  await Promise.all(media.map((m) => deleteUpload(m.url)));
  await audit(user.id, "deleted", "Album", id);
  done("/admin/gallery", "Album deleted");
}

export async function addMedia(fd: FormData) {
  const user = await requireUser();
  const albumId = str(fd, "albumId");
  const back = `/admin/gallery/${albumId}`;
  const files = fd.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
  const video = str(fd, "videoUrl");
  if (!files.length && !video) fail(back, "Choose photos or enter a YouTube URL.");
  if (video && !youtubeId(video)) fail(back, "That doesn't look like a valid YouTube URL.");

  let order = await prisma.media.count({ where: { albumId } });
  const created: string[] = [];
  try {
    for (const f of files) {
      const { url } = await saveUpload(f, "image");
      created.push(url);
      await prisma.media.create({ data: { albumId, url, type: "IMAGE", caption: str(fd, "caption") || null, order: order++ } });
    }
  } catch (e) {
    if (e instanceof UploadError) fail(back, `${e.message} (${created.length} file(s) uploaded before the error)`);
    throw e;
  }
  if (video) await prisma.media.create({ data: { albumId, url: video, type: "VIDEO", caption: str(fd, "caption") || null, order: order++ } });
  await audit(user.id, "added media to", "Album", albumId);
  done(back, `${files.length + (video ? 1 : 0)} item(s) added`);
}

export async function updateMedia(fd: FormData) {
  await requireUser();
  const id = str(fd, "id");
  const m = await prisma.media.update({ where: { id }, data: { caption: str(fd, "caption") || null, order: num(fd, "order") } });
  done(`/admin/gallery/${m.albumId}`, "Item updated");
}

export async function setCover(fd: FormData) {
  await requireUser();
  const albumId = str(fd, "albumId");
  await prisma.album.update({ where: { id: albumId }, data: { coverUrl: str(fd, "url") } });
  done(`/admin/gallery/${albumId}`, "Cover updated");
}

export async function deleteMedia(fd: FormData) {
  const user = await requireUser();
  const m = await prisma.media.delete({ where: { id: str(fd, "id") } }).catch(() => null);
  if (m) {
    await deleteUpload(m.url);
    await prisma.album.updateMany({ where: { id: m.albumId, coverUrl: m.url }, data: { coverUrl: null } });
    await audit(user.id, "deleted media from", "Album", m.albumId);
  }
  done(m ? `/admin/gallery/${m.albumId}` : "/admin/gallery", "Item removed");
}
