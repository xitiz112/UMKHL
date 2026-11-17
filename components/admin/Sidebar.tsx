"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BarChart3, Building2, ExternalLink, LayoutGrid, FileText, FolderOpen, Images, Inbox, LayoutDashboard, ListChecks, LogOut, Menu, Milestone, Newspaper, Settings, Tag, UserRound, Users, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { logout } from "@/app/admin/actions";

const GROUPS = [
  { title: "", items: [{ href: "/admin", label: "Dashboard", Icon: LayoutDashboard }, { href: "/admin/inbox", label: "Inbox", Icon: Inbox, badge: true }] },
  {
    title: "Content",
    items: [
      { href: "/admin/news", label: "News & Notices", Icon: Newspaper },
      { href: "/admin/categories", label: "Categories", Icon: Tag },
      { href: "/admin/gallery", label: "Gallery", Icon: Images },
      { href: "/admin/downloads", label: "Downloads", Icon: FolderOpen },
      { href: "/admin/pages", label: "Pages", Icon: FileText },
    ],
  },
  {
    title: "Company & Project",
    items: [
      { href: "/admin/team", label: "Team", Icon: Users },
      { href: "/admin/stats", label: "Key Stats", Icon: BarChart3 },
      { href: "/admin/key-features", label: "Feature Cards", Icon: LayoutGrid },
      { href: "/admin/features", label: "Salient Features", Icon: ListChecks },
      { href: "/admin/milestones", label: "Milestones", Icon: Milestone },
      { href: "/admin/partners", label: "Partners", Icon: Building2 },
    ],
  },
  { title: "System", items: [{ href: "/admin/settings", label: "Site Settings", Icon: Settings }, { href: "/admin/users", label: "Users", Icon: UserRound, superOnly: true }] },
];

export function Sidebar({ user, unread }: { user: { name: string; email: string; role: string }; unread: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  return (
    <>
      <div className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-line bg-white px-4 lg:hidden">
        <Image src="/logo.png" alt="UMKHL" width={262} height={86} className="h-8 w-auto" />
        <button type="button" onClick={() => setOpen((v) => !v)} aria-label="Toggle navigation" className="grid size-10 place-items-center rounded-lg hover:bg-surface">
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      <aside className={cn("fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-line bg-white transition-transform lg:translate-x-0", open ? "translate-x-0" : "-translate-x-full")}>
        <div className="flex h-16 items-center gap-2 border-b border-line px-5">
          <Image src="/logo.png" alt="UMKHL" width={262} height={86} className="h-8 w-auto" />
          <span className="rounded-md bg-surface px-1.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-muted">Admin</span>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Admin">
          {GROUPS.map((g) => (
            <div key={g.title || "main"} className="mb-5">
              {g.title && <p className="mb-1.5 px-3 text-[0.68rem] font-semibold uppercase tracking-wider text-muted/80">{g.title}</p>}
              <ul className="space-y-0.5">
                {g.items
                  .filter((it) => !("superOnly" in it && it.superOnly) || user.role === "SUPER_ADMIN")
                  .map(({ href, label, Icon, ...it }) => (
                    <li key={href}>
                      <Link href={href} onClick={() => setOpen(false)} className={cn("flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors", isActive(href) ? "bg-navy-900 text-white" : "text-navy-900/80 hover:bg-surface hover:text-navy-900")}>
                        <Icon className="size-4" strokeWidth={1.75} aria-hidden="true" />
                        <span className="flex-1">{label}</span>
                        {"badge" in it && it.badge && unread > 0 && <span className="rounded-full bg-energy px-1.5 text-[0.7rem] font-bold text-white">{unread}</span>}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="border-t border-line p-4">
          <Link href="/" target="_blank" className="mb-3 flex items-center gap-2 text-xs font-semibold text-brand hover:underline">
            View website <ExternalLink className="size-3" aria-hidden="true" />
          </Link>
          <div className="flex items-center justify-between gap-2">
            <Link href="/admin/account" className="min-w-0 rounded-lg hover:opacity-80">
              <p className="truncate text-sm font-semibold text-navy-900">{user.name}</p>
              <p className="truncate text-xs text-muted">{user.role === "SUPER_ADMIN" ? "Super admin" : "Editor"}</p>
            </Link>
            <form action={logout}>
              <button type="submit" aria-label="Sign out" className="grid size-9 place-items-center rounded-lg text-muted hover:bg-surface hover:text-navy-900">
                <LogOut className="size-4" />
              </button>
            </form>
          </div>
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-40 bg-navy-950/40 lg:hidden" onClick={() => setOpen(false)} />}
    </>
  );
}
