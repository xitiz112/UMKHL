import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { WaveLines } from "@/components/site/primitives";

export default function NotFound() {
  return (
    <section className="relative isolate flex min-h-[80vh] items-center overflow-hidden bg-navy-950 pt-24 text-white">
      <WaveLines className="absolute bottom-0 left-0 -z-10 h-80 w-full text-brand/30" />
      <div className="container-x">
        <p className="font-display text-7xl font-extrabold text-brand md:text-9xl">404</p>
        <h1 className="mt-4 text-3xl font-bold text-white md:text-4xl">This page has run dry.</h1>
        <p className="mt-3 max-w-md text-white/70">The page you are looking for doesn’t exist or has been moved.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-primary">Back to home <ArrowRight className="size-4" aria-hidden="true" /></Link>
          <Link href="/contact" className="btn btn-ghost-light">Contact us</Link>
        </div>
      </div>
    </section>
  );
}
