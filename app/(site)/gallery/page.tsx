import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getAlbums } from "@/lib/data";
import { EmptyState, PageHero } from "@/components/site/primitives";
import home from "@/components/site/home/home.module.css";
import css from "@/components/site/pages.module.css";

export const revalidate = 300;
export const metadata: Metadata = { title: "Gallery", description: "Photos and videos from the Mewa Khola Hydroelectric Project site." };

export default async function GalleryPage() {
  const albums = await getAlbums();

  return (
    <>
      <PageHero title="From the project site" description="Photos and videos documenting the construction of the Mewa Khola Hydroelectric Project." crumbs={[{ label: "Gallery" }]} scene="plant" />
      <section className={css.section}>
        <div className="container-x">
          {albums.length ? (
            <div className={css.albums}>
              {albums.map((a) => {
                const cover = a.coverUrl || a.media[0]?.url;
                return (
                  <article key={a.id} className={css.album}>
                    <div className={css.cover}>
                      {cover && <Image src={cover} alt="" fill sizes="(min-width: 768px) 700px, 100vw" className="object-cover" />}
                    </div>
                    <div>
                      <h2 className={home.h2}><Link href={`/gallery/${a.slug}`}>{a.title}</Link></h2>
                      {a.description && <p className={home.lead}>{a.description}</p>}
                      <p className="mt-4 font-semibold">
                        {a._count.media} {a._count.media === 1 ? "item" : "items"}
                        {a.dateLabel && `, ${a.dateLabel}`}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <EmptyState title="No albums yet" description="Photos from the project site will be published here soon." />
          )}
        </div>
      </section>
    </>
  );
}
