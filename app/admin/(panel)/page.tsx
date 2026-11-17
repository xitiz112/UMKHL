import Link from "next/link";
import { ArrowRight, FileText, Images, Inbox, Newspaper, Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { AdminPageHeader, Flash, Panel } from "@/components/admin/ui";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const user = await requireUser();
  const { denied } = await searchParams;
  const [unread, published, drafts, albums, docs, messages, logs] = await Promise.all([
    prisma.contactMessage.count({ where: { isRead: false, isArchived: false } }),
    prisma.post.count({ where: { status: "PUBLISHED" } }),
    prisma.post.count({ where: { status: { in: ["DRAFT", "SCHEDULED"] } } }),
    prisma.album.count(),
    prisma.document.count(),
    prisma.contactMessage.findMany({ where: { isArchived: false }, orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { user: { select: { name: true } } } }),
  ]);

  const cards = [
    { label: "Unread messages", value: unread, href: "/admin/inbox", Icon: Inbox },
    { label: "Published posts", value: published, href: "/admin/news", Icon: Newspaper, sub: `${drafts} draft/scheduled` },
    { label: "Gallery albums", value: albums, href: "/admin/gallery", Icon: Images },
    { label: "Documents", value: docs, href: "/admin/downloads", Icon: FileText },
  ];

  return (
    <>
      <AdminPageHeader
        title={`Welcome back, ${user.name.split(" ")[0]}`}
        description="Here's what's happening on the website."
        action={
          <Link href="/admin/news/new" className="btn btn-primary btn-sm">
            <Plus className="size-4" aria-hidden="true" /> New post
          </Link>
        }
      />
      <Flash error={denied ? "You don't have permission to access that page." : undefined} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, href, Icon, sub }) => (
          <Link key={label} href={href} className="card group p-5 transition-shadow hover:shadow-[var(--shadow-soft)]">
            <div className="flex items-center justify-between">
              <span className="grid size-10 place-items-center rounded-lg bg-brand-50 text-brand"><Icon className="size-5" strokeWidth={1.75} /></span>
              <ArrowRight className="size-4 text-muted transition-transform group-hover:translate-x-0.5" />
            </div>
            <p className="mt-4 font-display text-3xl font-bold text-navy-900">{value}</p>
            <p className="text-sm text-muted">{label}</p>
            {sub && <p className="mt-1 text-xs text-muted/80">{sub}</p>}
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="Recent messages">
          {messages.length ? (
            <ul className="-mx-2 divide-y divide-line">
              {messages.map((m) => (
                <li key={m.id}>
                  <Link href={`/admin/inbox/${m.id}`} className="flex items-start gap-3 rounded-lg px-2 py-3 hover:bg-surface">
                    <span className={`mt-1.5 size-2 shrink-0 rounded-full ${m.isRead ? "bg-transparent" : "bg-energy"}`} />
                    <span className="min-w-0 flex-1">
                      <span className="flex justify-between gap-3 text-sm">
                        <span className={m.isRead ? "text-navy-900" : "font-semibold text-navy-900"}>{m.name}</span>
                        <span className="shrink-0 text-xs text-muted">{formatDate(m.createdAt)}</span>
                      </span>
                      <span className="block truncate text-sm text-muted">{m.subject}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">No messages yet.</p>
          )}
        </Panel>
        <Panel title="Recent activity">
          {logs.length ? (
            <ul className="space-y-3 text-sm">
              {logs.map((l) => (
                <li key={l.id} className="flex justify-between gap-3">
                  <span className="text-navy-900">
                    <span className="font-semibold">{l.user?.name ?? "System"}</span> {l.action} <span className="text-muted">{l.entity}</span>
                  </span>
                  <span className="shrink-0 text-xs text-muted">{formatDate(l.createdAt)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">No activity yet.</p>
          )}
        </Panel>
      </div>
    </>
  );
}
