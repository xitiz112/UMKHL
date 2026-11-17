import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Images } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { EmptyState, PageHero, WaveLines } from "@/components/site/primitives";
import { Reveal } from "@/components/site/Reveal";

export const revalidate = 300;
export const metadata: Metadata = { title: "Gallery", description: "Photos and videos from the Mewa Khola Hydroelectric Project site." };

export default async function GalleryPage() {
  const albums = await prisma.album.findMany({
    where: { published: true },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    include: { _count: { select: { media: true } }, media: { where: { type: "IMAGE" }, orderBy: { order: "asc" }, take: 1 } },
  });

  return (
    <>
      <PageHero eyebrow="Gallery" title="From the project site" description="Photo stories and videos documenting the construction of the Mewa Khola Hydroelectric Project." crumbs={[{ label: "Gallery" }]} />
      <section className="section">
        <div className="container-x">
          {albums.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {albums.map((a, i) => {
                const cover = a.coverUrl || a.media[0]?.url;
                return (
                  <Reveal key={a.id} delay={(i % 3) * 80} as="article" className="group relative">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-navy-900">
                      {cover ? (
                        <Image src={cover} alt="" fill sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                      ) : (
                        <WaveLines className="absolute inset-0 h-full w-full text-brand/50" />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/10 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                        <p className="text-xs font-medium text-white/70">
                          {a._count.media} {a._count.media === 1 ? "item" : "items"}
                          {a.dateLabel && ` · ${a.dateLabel}`}
                        </p>
                        <h2 className="mt-1 text-xl font-semibold text-white">
                          <Link href={`/gallery/${a.slug}`} className="after:absolute after:inset-0">{a.title}</Link>
                        </h2>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          ) : (
            <EmptyState icon={<Images className="size-5" />} title="No albums yet" description="Photos from the project site will be published here soon." />
          )}
        </div>
      </section>
    </>
  );
}
