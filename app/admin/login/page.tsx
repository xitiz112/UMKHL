import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { WaveLines } from "@/components/site/primitives";
import { LoginForm } from "./LoginForm";
import { img } from "@/lib/images";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getSession()) redirect("/admin");
  const { next } = await searchParams;
  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative isolate hidden overflow-hidden bg-navy-950 p-12 text-white lg:flex lg:flex-col lg:justify-end">
        <Image src={img("tunnel-inspection.jpg")} alt="" fill className="-z-20 object-cover opacity-30" sizes="50vw" />
        <WaveLines className="absolute bottom-0 left-0 -z-10 h-80 w-full text-brand/40" />
        <p className="font-display text-3xl font-bold text-white">Mewa Khola Hydroelectric Project</p>
        <p className="mt-2 text-white/70">Content management for the UMKHL website.</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <Image src="/logo.png" alt="UMKHL" width={262} height={86} className="h-11 w-auto" />
          <h1 className="mt-8 text-2xl font-bold">Sign in to admin</h1>
          <p className="mb-8 mt-1 text-sm text-muted">Authorised staff only.</p>
          <LoginForm next={next} />
        </div>
      </div>
    </main>
  );
}
