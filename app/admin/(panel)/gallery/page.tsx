import Link from "next/link";
import { Images } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { AdminPageHeader, Badge, Checkbox, Flash, Input, Panel } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/client";
import { saveAlbum } from "./actions";

export const metadata = { title: "Gallery" };

export default async function GalleryAdmin({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams;
  const albums = await prisma.album.findMany({ orderBy: [{ order: "asc" }, { createdAt: "desc" }], include: { _count: { select: { media: true } }, media: { where: { type: "IMAGE" }, take: 1, orderBy: { order: "asc" } } } });
  return (
    <>
      <AdminPageHeader title="Gallery" description="Photo albums and videos from the project site." />
      <Flash {...sp} />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="grid gap-4 sm:grid-cols-2">
          {albums.length === 0 && <p className="text-sm text-muted">No albums yet. Create your first album.</p>}
          {albums.map((a) => {
            const cover = a.coverUrl || a.media[0]?.url;
            return (
              <Link key={a.id} href={`/admin/gallery/${a.id}`} className="card group overflow-hidden transition-shadow hover:shadow-[var(--shadow-soft)]">
                <div className="aspect-[16/10] bg-surface">
                  {cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={cover} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="grid h-full place-items-center text-muted"><Images className="size-8" strokeWidth={1.25} /></div>
                  )}
                </div>
                <div className="flex items-center justify-between gap-3 p-4">
                  <div>
                    <p className="font-semibold text-navy-900 group-hover:text-brand">{a.title}</p>
                    <p className="text-xs text-muted">{a._count.media} items</p>
                  </div>
                  {!a.published && <Badge>Hidden</Badge>}
                </div>
              </Link>
            );
          })}
        </div>
        <Panel title="New album">
          <form action={saveAlbum} className="space-y-4">
            <Input label="Title" name="title" required />
            <Input label="Date label" name="dateLabel" placeholder="e.g. March 2026" />
            <input type="hidden" name="order" value={albums.length} />
            <Checkbox label="Published" name="published" defaultChecked />
            <div><SubmitButton>Create album</SubmitButton></div>
          </form>
        </Panel>
      </div>
    </>
  );
}
