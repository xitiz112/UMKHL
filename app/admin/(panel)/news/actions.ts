"use server";

import { requireUser } from "@/lib/auth";
import { attempt, bool, done, formInput, str } from "@/lib/admin";
import { fileFrom } from "@/lib/storage";
import { posts } from "@/lib/services";

export async function savePost(fd: FormData) {
  const user = await requireUser();
  const id = str(fd, "id") || undefined;
  const back = id ? `/admin/news/${id}` : "/admin/news/new";
  const input = formInput(fd);
  const cover = { file: fileFrom(fd, "cover"), remove: bool(fd, "removeCover") };
  const post = await attempt(back, () => (id ? posts.update(id, input, user, cover) : posts.create(input, user, cover)));
  done(`/admin/news/${post.id}`, post.status === "PUBLISHED" ? "Post published" : "Post saved");
}

export async function deletePost(fd: FormData) {
  const user = await requireUser();
  await attempt("/admin/news", () => posts.remove(str(fd, "id"), user));
  done("/admin/news", "Post deleted");
}
