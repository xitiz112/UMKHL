import Link from "next/link";
import { PageHero } from "@/components/site/primitives";
import home from "@/components/site/home/home.module.css";
import css from "@/components/site/pages.module.css";

export default function NotFound() {
  return (
    <>
      <PageHero crumbs={[{ label: "Page not found" }]} title="This page has run dry" description="The page you are looking for doesn’t exist or has been moved." />
      <section className={css.section}>
        <div className="container-x flex flex-wrap items-center gap-x-7 gap-y-4">
          <Link href="/" className={home.button}>Go to the home page</Link>
          <Link href="/contact" className={home.textLink}>Contact us</Link>
        </div>
      </section>
    </>
  );
}
