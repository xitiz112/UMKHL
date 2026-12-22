import { notFound } from "next/navigation";
import { getPage } from "@/lib/data";
import { renderMarkdown } from "@/lib/markdown";
import { formatDate } from "@/lib/utils";
import { PageHero, Prose } from "@/components/site/primitives";
import css from "@/components/site/pages.module.css";

export async function LegalPage({ slug }: { slug: string }) {
  const page = await getPage(slug);
  if (!page) notFound();
  return (
    <>
      <PageHero title={page.title} description={`Last updated ${formatDate(page.updatedAt)}`} crumbs={[{ label: page.title }]} />
      <section className={css.section}>
        <div className="container-x">
          <Prose html={renderMarkdown(page.content)} className={`prose-lg ${css.narrow}`} />
        </div>
      </section>
    </>
  );
}
