import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PageHero } from "@/components/site/primitives";
import { GalleryGrid } from "@/components/site/GalleryGrid";

export const revalidate = 300;

async function getAlbum(slug: string) {
  return prisma.album.findFirst({ where: { slug, published: true }, include: { media: { orderBy: { order: "asc" } } } });
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const album = await getAlbum((await params).slug);
  return album ? { title: album.title, description: album.description ?? undefined } : { title: "Not found" };
}

export default async function AlbumPage({ params }: { params: Promise<{ slug: string }> }) {
  const album = await getAlbum((await params).slug);
  if (!album) notFound();
  return (
    <>
      <PageHero eyebrow={album.dateLabel || "Album"} title={album.title} description={album.description ?? undefined} crumbs={[{ label: "Gallery", href: "/gallery" }, { label: album.title }]} image={album.coverUrl || album.media.find((m) => m.type === "IMAGE")?.url} />
      <section className="section">
        <div className="container-x">
          <GalleryGrid items={album.media.map((m) => ({ id: m.id, type: m.type, url: m.url, caption: m.caption }))} />
        </div>
      </section>
    </>
  );
}
