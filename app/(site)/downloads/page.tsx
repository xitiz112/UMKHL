import type { Metadata } from "next";
import Link from "next/link";
import { getDocuments } from "@/lib/data";
import { formatBytes, formatDate } from "@/lib/utils";
import { EmptyState, PageHero } from "@/components/site/primitives";
import home from "@/components/site/home/home.module.css";
import css from "@/components/site/pages.module.css";

export const revalidate = 300;
export const metadata: Metadata = { title: "Downloads", description: "Company profile, reports and notices from UMKHL Pvt. Ltd." };

export default async function DownloadsPage() {
  const docs = await getDocuments();
  const groups = docs.reduce<Record<string, typeof docs>>((acc, d) => {
    (acc[d.category] ||= []).push(d);
    return acc;
  }, {});

  return (
    <>
      <PageHero title="Downloads" description="Company profile, annual reports, notices and other public documents." crumbs={[{ label: "Downloads" }]} />
      <section className={css.section}>
        <div className="container-x space-y-16">
          {docs.length === 0 && (
            <EmptyState title="No documents yet" description="Reports, notices and the company profile will be available here soon. If you need a document now, ask our Kathmandu office.">
              <Link href="/contact" className={home.textLink}>Contact us</Link>
            </EmptyState>
          )}
          {Object.entries(groups).map(([category, items]) => (
            <div key={category}>
              <h2 className={home.h2}>{category}</h2>
              <ul className="mt-6">
                {items.map((d) => (
                  <li key={d.id} className={css.story}>
                    <time className={css.meta} dateTime={d.publishedAt.toISOString()}>{formatDate(d.publishedAt)}</time>
                    <div>
                      <h3><a href={d.fileUrl} download>{d.title}</a></h3>
                      <p>Download {d.fileUrl.split(".").pop()?.toUpperCase()}, {formatBytes(d.fileSize)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
