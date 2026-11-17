"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Download, Menu, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

type NavItem = { label: string; href: string; children?: { label: string; href: string; description: string }[] };

const NAV: NavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "About",
    href: "/about",
    children: [
      { label: "Company Profile", href: "/about", description: "Who we are, vision & mission" },
      { label: "Our Team", href: "/about/team", description: "Board, management & technical team" },
    ],
  },
  { label: "Project", href: "/project" },
  { label: "News", href: "/news" },
  { label: "Gallery", href: "/gallery" },
  { label: "Downloads", href: "/downloads" },
  { label: "Contact", href: "/contact" },
];

export function Logo({ className }: { className?: string }) {
  return (
    <Image src="/logo.png" alt="UMKHL" width={262} height={86} priority className={cn("h-9 w-auto md:h-10", className)} />
  );
}

export function Header({ companyProfileUrl }: { companyProfileUrl: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
    setAboutOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMobileOpen(false);
        setAboutOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
  }, [mobileOpen]);

  // The home page hero is an inset card on a white page, so the header is always solid there.
  const solid = scrolled || mobileOpen || pathname === "/";
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const profileHref = companyProfileUrl || "/downloads";

  return (
    <>
      <a href="#main" className="sr-only z-[60] rounded bg-white px-4 py-2 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,color] duration-300",
          solid ? "bg-white/95 text-navy-900 shadow-[0_1px_0_rgb(11_31_75/0.06),0_8px_24px_-16px_rgb(11_31_75/0.25)] backdrop-blur" : "text-white",
        )}
      >
        <div className="container-x flex h-[72px] items-center justify-between gap-6 md:h-20">
          <Link href="/" aria-label="UMKHL home" className={cn("rounded-xl px-2 py-1 transition-colors", !solid && "bg-white")}>
            <Logo />
          </Link>

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV.map((item) =>
                item.children ? (
                  <li key={item.label} className="relative" onMouseEnter={() => setAboutOpen(true)} onMouseLeave={() => setAboutOpen(false)}>
                    <button
                      type="button"
                      aria-expanded={aboutOpen}
                      aria-haspopup="true"
                      onClick={() => setAboutOpen((v) => !v)}
                      className={cn("relative flex items-center gap-1 px-3 py-2 text-sm font-medium transition-opacity hover:opacity-100", isActive(item.href) ? "opacity-100" : "opacity-80")}
                    >
                      {item.label}
                      <ChevronDown className={cn("size-3.5 transition-transform", aboutOpen && "rotate-180")} aria-hidden="true" />
                      {isActive(item.href) && <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded bg-energy" />}
                    </button>
                    <div className={cn("absolute left-1/2 top-full w-72 -translate-x-1/2 pt-3 transition-all", aboutOpen ? "visible opacity-100" : "invisible -translate-y-1 opacity-0")}>
                      <ul className="card overflow-hidden p-2 text-navy-900 shadow-[var(--shadow-lift)]">
                        {item.children.map((c) => (
                          <li key={c.href}>
                            <Link href={c.href} className="block rounded-lg px-3 py-2.5 hover:bg-surface">
                              <span className="block text-sm font-semibold">{c.label}</span>
                              <span className="block text-xs text-muted">{c.description}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                ) : (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive(item.href) ? "page" : undefined}
                      className={cn("relative block px-3 py-2 text-sm font-medium transition-opacity hover:opacity-100", isActive(item.href) ? "opacity-100" : "opacity-80")}
                    >
                      {item.label}
                      {isActive(item.href) && <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded bg-energy" />}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setSearchOpen(true)} aria-label="Search" className="grid size-10 place-items-center rounded-full transition-colors hover:bg-black/5">
              <Search className="size-[18px]" />
            </button>
            <a href={profileHref} className={cn("btn btn-sm hidden md:inline-flex", solid ? "btn-navy" : "btn-ghost-light")}>
              <Download className="size-3.5" aria-hidden="true" /> Company Profile
            </a>
            <button type="button" onClick={() => setMobileOpen((v) => !v)} aria-label={mobileOpen ? "Close menu" : "Open menu"} aria-expanded={mobileOpen} className="grid size-10 place-items-center rounded-full hover:bg-black/5 lg:hidden">
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <div className={cn("fixed inset-x-0 bottom-0 top-[72px] overflow-y-auto bg-white text-navy-900 transition-all duration-300 lg:hidden", mobileOpen ? "visible translate-x-0 opacity-100" : "invisible translate-x-6 opacity-0")}>
          <nav aria-label="Mobile" className="container-x py-6">
            <ul className="divide-y divide-line">
              {NAV.map((item) => (
                <li key={item.label} className="py-1">
                  <Link href={item.href} className={cn("flex items-center justify-between py-3 font-display text-xl font-semibold", isActive(item.href) && "text-brand")}>
                    {item.label}
                  </Link>
                  {item.children && (
                    <ul className="mb-3 ml-1 space-y-1 border-l border-line pl-4">
                      {item.children.slice(1).map((c) => (
                        <li key={c.href}>
                          <Link href={c.href} className="block py-1.5 text-sm text-muted">{c.label}</Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
            <a href={profileHref} className="btn btn-navy mt-8 w-full">
              <Download className="size-4" aria-hidden="true" /> Company Profile
            </a>
          </nav>
        </div>
      </header>

      {/* Search overlay */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search the site"
        className={cn("fixed inset-0 z-[70] bg-navy-950/60 backdrop-blur-sm transition-opacity", searchOpen ? "visible opacity-100" : "invisible opacity-0")}
        onClick={() => setSearchOpen(false)}
      >
        <div className="bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
          <form
            className="container-x flex h-24 items-center gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              const q = searchRef.current?.value.trim();
              if (q) router.push(`/search?q=${encodeURIComponent(q)}`);
            }}
          >
            <Search className="size-5 shrink-0 text-muted" aria-hidden="true" />
            <input ref={searchRef} type="search" name="q" placeholder="Search news, notices, documents…" aria-label="Search query" className="h-full flex-1 bg-transparent font-display text-lg text-navy-900 outline-none placeholder:text-muted/70 md:text-2xl" />
            <button type="button" onClick={() => setSearchOpen(false)} aria-label="Close search" className="grid size-10 place-items-center rounded-full hover:bg-surface">
              <X className="size-5" />
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
