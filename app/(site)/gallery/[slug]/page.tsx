import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAlbum as getAlbumBySlug } from "@/lib/data";
import { PageHero } from "@/components/site/primitives";
import { GalleryGrid } from "@/components/site/GalleryGrid";
import css from "@/components/site/pages.module.css";

export const revalidate = 300;

async function getAlbum(slug: string) {
  return getAlbumBySlug(slug);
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
      <PageHero title={album.title} description={[album.description, album.dateLabel].filter(Boolean).join(" ") || undefined} crumbs={[{ label: "Gallery", href: "/gallery" }, { label: album.title }]} scene="plant" />
      <section className={css.section}>
        <div className="container-x">
          <GalleryGrid items={album.media.map((m) => ({ id: m.id, type: m.type, url: m.url, caption: m.caption }))} />
        </div>
      </section>
    </>
  );
}
