import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { SiteSettings } from "@/lib/settings";
import { WaveLines } from "./primitives";
import { FacebookIcon, LinkedinIcon, YoutubeIcon } from "./icons";

const QUICK = [
  { label: "Home", href: "/" },
  { label: "Company Profile", href: "/about" },
  { label: "Our Team", href: "/about/team" },
  { label: "News & Notices", href: "/news" },
  { label: "Contact", href: "/contact" },
];
const PROJECT = [
  { label: "Project Overview", href: "/project" },
  { label: "Salient Features", href: "/project#salient-features" },
  { label: "Gallery", href: "/gallery" },
  { label: "Downloads", href: "/downloads" },
];

export function Footer({ s }: { s: SiteSettings }) {
  const socials = [
    { href: s.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: s.linkedin, label: "LinkedIn", Icon: LinkedinIcon },
    { href: s.youtube, label: "YouTube", Icon: YoutubeIcon },
  ].filter((x) => x.href);

  return (
    <footer className="relative isolate overflow-hidden bg-navy-950 text-white/70">
      <WaveLines className="absolute -top-24 left-0 -z-10 h-72 w-full text-brand/20" />
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr] lg:py-20">
        <div>
          <Link href="/" aria-label="UMKHL home" className="inline-block rounded-xl bg-white px-2.5 py-1.5">
            <Image src="/logo.png" alt="UMKHL" width={262} height={86} className="h-9 w-auto" />
          </Link>
          <p className="mt-5 max-w-xs text-sm leading-relaxed">{s.footerBlurb}</p>
          {socials.length > 0 && (
            <ul className="mt-6 flex gap-2">
              {socials.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid size-9 place-items-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-white/40 hover:text-white">
                    <Icon className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <FooterCol title="Quick Links" links={QUICK} />
        <FooterCol title="Project" links={PROJECT} />

        <div>
          <h2 className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-white">Contact Us</h2>
          <ul className="mt-5 space-y-4 text-sm">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
              <span>{s.address}</span>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
              <a href={`tel:${s.phone.replace(/[^+\d]/g, "")}`} className="hover:text-white">{s.phone}</a>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
              <a href={`mailto:${s.email}`} className="hover:text-white">{s.email}</a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-3 py-6 text-xs text-white/50 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {s.siteName} All rights reserved.</p>
          <ul className="flex gap-5">
            <li><Link href="/privacy-policy" className="hover:text-white">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-white">Terms of Use</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <h2 className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-white">{title}</h2>
      <ul className="mt-5 space-y-3 text-sm">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="transition-colors hover:text-white">{l.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
