"use client";

import Link from "next/link";
import { PageHero } from "@/components/site/primitives";
import home from "@/components/site/home/home.module.css";
import css from "@/components/site/pages.module.css";

export default function SiteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <>
      <PageHero crumbs={[{ label: "Error" }]} title="This page didn’t load" description="Something went wrong on our side. Try again in a moment." />
      <section className={css.section}>
        <div className="container-x flex flex-wrap items-center gap-x-7 gap-y-4">
          <button type="button" onClick={reset} className={home.button}>Try again</button>
          <Link href="/" className={home.textLink}>Go to the home page</Link>
        </div>
      </section>
    </>
  );
}
