import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Play, Star } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { youtubeId } from "@/lib/utils";
import { AdminPageHeader, Checkbox, Flash, Input, Panel, Textarea } from "@/components/admin/ui";
import { ConfirmForm, DeleteButton, SubmitButton } from "@/components/admin/client";
import { addMedia, deleteAlbum, deleteMedia, saveAlbum, setCover, updateMedia } from "../actions";

export const metadata = { title: "Edit album" };

export default async function AlbumAdmin({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const album = await prisma.album.findUnique({ where: { id }, include: { media: { orderBy: { order: "asc" } } } });
  if (!album) notFound();

  return (
    <>
      <Link href="/admin/gallery" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-navy-900"><ArrowLeft className="size-4" /> All albums</Link>
      <AdminPageHeader
        title={album.title}
        action={
          <div className="flex items-center gap-4 text-sm">
            {album.published && <Link href={`/gallery/${album.slug}`} target="_blank" className="font-semibold text-brand hover:underline">View on site</Link>}
            <ConfirmForm action={deleteAlbum} message="Delete this album and all its photos?">
              <input type="hidden" name="id" value={album.id} />
              <DeleteButton label="Delete album" />
            </ConfirmForm>
          </div>
        }
      />
      <Flash {...sp} />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Panel title="Add photos or video">
            <form action={addMedia} className="grid gap-4 md:grid-cols-2">
              <input type="hidden" name="albumId" value={album.id} />
              <div className="md:col-span-2">
                <label htmlFor="photos" className="field-label">Photos</label>
                <input id="photos" name="photos" type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" className="block w-full rounded-xl border border-dashed border-line bg-surface p-6 text-sm text-muted file:mr-4 file:rounded-full file:border-0 file:bg-white file:px-4 file:py-2 file:text-sm file:font-semibold file:text-navy-900" />
                <p className="mt-1.5 text-xs text-muted">Select multiple images · max 8 MB each</p>
              </div>
              <Input label="…or YouTube URL" name="videoUrl" placeholder="https://youtu.be/…" />
              <Input label="Caption (optional)" name="caption" />
              <div className="md:col-span-2"><SubmitButton>Upload</SubmitButton></div>
            </form>
          </Panel>

          <Panel title={`Items (${album.media.length})`}>
            {album.media.length === 0 ? (
              <p className="text-sm text-muted">No items yet.</p>
            ) : (
              <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {album.media.map((m) => {
                  const thumb = m.type === "VIDEO" ? `https://i.ytimg.com/vi/${youtubeId(m.url)}/hqdefault.jpg` : m.url;
                  const isCover = album.coverUrl === m.url;
                  return (
                    <li key={m.id} className="overflow-hidden rounded-xl border border-line">
                      <div className="relative aspect-[4/3] bg-surface">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={thumb} alt="" className="h-full w-full object-cover" />
                        {m.type === "VIDEO" && <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-navy-950/80 px-2 py-0.5 text-[0.7rem] font-semibold text-white"><Play className="size-3" /> Video</span>}
                        {isCover && <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[0.7rem] font-semibold text-navy-900"><Star className="size-3 fill-current" /> Cover</span>}
                      </div>
                      <form action={updateMedia} className="space-y-2 p-3">
                        <input type="hidden" name="id" value={m.id} />
                        <input name="caption" defaultValue={m.caption ?? ""} placeholder="Caption" aria-label="Caption" className="input py-1.5 text-xs" />
                        <div className="flex items-center gap-2">
                          <input name="order" type="number" defaultValue={m.order} aria-label="Order" className="input w-16 py-1.5 text-xs" />
                          <SubmitButton variant="outline" className="!px-3 !py-1.5 text-xs">Save</SubmitButton>
                        </div>
                      </form>
                      <div className="flex items-center justify-between border-t border-line px-3 py-2 text-xs">
                        {m.type === "IMAGE" && !isCover ? (
                          <form action={setCover}>
                            <input type="hidden" name="albumId" value={album.id} />
                            <input type="hidden" name="url" value={m.url} />
                            <button type="submit" className="font-semibold text-brand hover:underline">Set as cover</button>
                          </form>
                        ) : <span />}
                        <ConfirmForm action={deleteMedia} message="Remove this item?">
                          <input type="hidden" name="id" value={m.id} />
                          <DeleteButton label="Remove" />
                        </ConfirmForm>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>
        </div>

        <Panel title="Album details">
          <form action={saveAlbum} className="space-y-4">
            <input type="hidden" name="id" value={album.id} />
            <Input label="Title" name="title" defaultValue={album.title} required />
            <Input label="Slug" name="slug" defaultValue={album.slug} />
            <Input label="Date label" name="dateLabel" defaultValue={album.dateLabel} />
            <Textarea label="Description" name="description" defaultValue={album.description ?? ""} rows={3} className="[&_textarea]:min-h-0" />
            <Input label="Order" name="order" type="number" defaultValue={album.order} />
            <Checkbox label="Published" name="published" defaultChecked={album.published} />
            <div><SubmitButton /></div>
          </form>
        </Panel>
      </div>
    </>
  );
}
