import type { Metadata } from "next";
import { Download, FileText, FolderOpen } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatBytes, formatDate } from "@/lib/utils";
import { EmptyState, PageHero } from "@/components/site/primitives";

export const revalidate = 300;
export const metadata: Metadata = { title: "Downloads", description: "Company profile, reports and notices from UMKHL Pvt. Ltd." };

export default async function DownloadsPage() {
  const docs = await prisma.document.findMany({ orderBy: { publishedAt: "desc" } });
  const groups = docs.reduce<Record<string, typeof docs>>((acc, d) => {
    (acc[d.category] ||= []).push(d);
    return acc;
  }, {});

  return (
    <>
      <PageHero eyebrow="Resources" title="Downloads" description="Company profile, annual reports, notices and other public documents." crumbs={[{ label: "Downloads" }]} />
      <section className="section">
        <div className="container-x max-w-4xl space-y-12">
          {docs.length === 0 && <EmptyState icon={<FolderOpen className="size-5" />} title="No documents yet" description="Reports, notices and the company profile will be available here soon." />}
          {Object.entries(groups).map(([category, items]) => (
            <div key={category}>
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted">{category}</h2>
              <ul className="card divide-y divide-line">
                {items.map((d) => (
                  <li key={d.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-4">
                      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand">
                        <FileText className="size-5" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <div>
                        <p className="font-semibold text-navy-900">{d.title}</p>
                        <p className="mt-0.5 text-xs text-muted">
                          {formatDate(d.publishedAt)} · {d.fileUrl.split(".").pop()?.toUpperCase()} · {formatBytes(d.fileSize)}
                        </p>
                      </div>
                    </div>
                    <a href={d.fileUrl} download className="btn btn-outline btn-sm self-start sm:self-auto">
                      <Download className="size-4" aria-hidden="true" /> Download
                    </a>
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
