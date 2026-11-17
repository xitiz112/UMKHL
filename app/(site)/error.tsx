"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";

export default function SiteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="flex min-h-[80vh] items-center bg-navy-950 pt-24 text-white">
      <div className="container-x">
        <p className="font-display text-7xl font-extrabold text-energy">500</p>
        <h1 className="mt-4 text-3xl font-bold text-white">Something went wrong.</h1>
        <p className="mt-3 max-w-md text-white/70">We couldn’t load this page. Please try again in a moment.</p>
        <div className="mt-8 flex gap-3">
          <button type="button" onClick={reset} className="btn btn-primary"><RotateCcw className="size-4" aria-hidden="true" /> Try again</button>
          <Link href="/" className="btn btn-ghost-light">Home</Link>
        </div>
      </div>
    </section>
  );
}
