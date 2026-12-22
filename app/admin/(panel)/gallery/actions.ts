"use server";

import { requireUser } from "@/lib/auth";
import { attempt, done, formInput, formWithChecks, str } from "@/lib/admin";
import { albums, media } from "@/lib/services";

export async function saveAlbum(fd: FormData) {
  const user = await requireUser();
  const id = str(fd, "id");
  const back = id ? `/admin/gallery/${id}` : "/admin/gallery";
  const input = formWithChecks(fd, ["published"]);
  const album = await attempt(back, () => (id ? albums.update(id, input, user) : albums.create(input, user)));
  done(`/admin/gallery/${album.id}`, id ? "Album saved" : "Album created. Now add photos.");
}

export async function deleteAlbum(fd: FormData) {
  const user = await requireUser();
  await attempt("/admin/gallery", () => albums.remove(str(fd, "id"), user));
  done("/admin/gallery", "Album deleted");
}

export async function addMedia(fd: FormData) {
  const user = await requireUser();
  const albumId = str(fd, "albumId");
  const back = `/admin/gallery/${albumId}`;
  const photos = fd.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
  const added = await attempt(back, () => media.add(albumId, { photos, videoUrl: str(fd, "videoUrl"), caption: str(fd, "caption") }, user));
  done(back, `${added} item(s) added`);
}

export async function updateMedia(fd: FormData) {
  const user = await requireUser();
  const item = await attempt("/admin/gallery", () => media.update(str(fd, "id"), formInput(fd), user));
  done(`/admin/gallery/${item.albumId}`, "Item updated");
}

export async function setCover(fd: FormData) {
  const user = await requireUser();
  const albumId = str(fd, "albumId");
  await attempt(`/admin/gallery/${albumId}`, () => albums.setCover(albumId, str(fd, "url"), user));
  done(`/admin/gallery/${albumId}`, "Cover updated");
}

export async function deleteMedia(fd: FormData) {
  const user = await requireUser();
  const item = await attempt("/admin/gallery", () => media.remove(str(fd, "id"), user));
  done(`/admin/gallery/${item.albumId}`, "Item removed");
}
