import { notFound } from "next/navigation";
import { getPage } from "@/lib/content";
import { renderMarkdown } from "@/lib/markdown";
import { formatDate } from "@/lib/utils";
import { PageHero, Prose } from "@/components/site/primitives";

export async function LegalPage({ slug }: { slug: string }) {
  const page = await getPage(slug);
  if (!page) notFound();
  return (
    <>
      <PageHero eyebrow="Legal" title={page.title} description={`Last updated ${formatDate(page.updatedAt)}`} crumbs={[{ label: page.title }]} image={null} />
      <section className="section">
        <div className="container-x max-w-3xl">
          <Prose html={renderMarkdown(page.content)} />
        </div>
      </section>
    </>
  );
}
