import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { AdminPageHeader, Flash, Table } from "@/components/admin/ui";

export const metadata = { title: "Inbox" };

export default async function InboxPage({ searchParams }: { searchParams: Promise<{ view?: string; saved?: string; error?: string }> }) {
  const sp = await searchParams;
  const archived = sp.view === "archived";
  const messages = await prisma.contactMessage.findMany({ where: { isArchived: archived }, orderBy: { createdAt: "desc" }, take: 200 });
  return (
    <>
      <AdminPageHeader
        title="Inbox"
        description="Messages submitted through the contact form."
        action={
          <div className="flex rounded-full border border-line bg-white p-1 text-sm font-semibold">
            <Link href="/admin/inbox" className={cn("rounded-full px-4 py-1.5", !archived ? "bg-navy-900 text-white" : "text-muted")}>Inbox</Link>
            <Link href="/admin/inbox?view=archived" className={cn("rounded-full px-4 py-1.5", archived ? "bg-navy-900 text-white" : "text-muted")}>Archived</Link>
          </div>
        }
      />
      <Flash saved={sp.saved} error={sp.error} />
      <Table head={["From", "Subject", "Received", ""]} empty={!messages.length}>
        {messages.map((m) => (
          <tr key={m.id} className={cn("hover:bg-surface/60", !m.isRead && "bg-brand-50/40")}>
            <td className="px-5 py-3.5">
              <p className={cn("text-navy-900", !m.isRead && "font-semibold")}>{!m.isRead && <span className="mr-2 inline-block size-2 rounded-full bg-energy" />}{m.name}</p>
              <p className="text-xs text-muted">{m.email}</p>
            </td>
            <td className="max-w-xs px-5 py-3.5">
              <Link href={`/admin/inbox/${m.id}`} className={cn("block truncate hover:text-brand", !m.isRead ? "font-semibold text-navy-900" : "text-muted")}>{m.subject}</Link>
            </td>
            <td className="whitespace-nowrap px-5 py-3.5 text-muted">{formatDate(m.createdAt)}</td>
            <td className="px-5 py-3.5 text-right"><Link href={`/admin/inbox/${m.id}`} className="font-semibold text-brand hover:underline">Open</Link></td>
          </tr>
        ))}
      </Table>
    </>
  );
}
