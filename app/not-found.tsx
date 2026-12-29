import Link from "next/link";
import { anek } from "./fonts";
import { PageHero } from "@/components/site/primitives";
import home from "@/components/site/home/home.module.css";

export default function RootNotFound() {
  return (
    <div className={`site ${anek.variable}`}>
      <main>
        <PageHero crumbs={[{ label: "Page not found" }]} title="This page has run dry" description="The page you are looking for doesn’t exist or has been moved." />
        <div className="container-x py-16">
          <Link href="/" className={home.button}>Go to the home page</Link>
        </div>
      </main>
    </div>
  );
}
