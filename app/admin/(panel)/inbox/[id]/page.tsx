import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, Phone, Reply } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { audit, requireUser } from "@/lib/auth";
import { done, str } from "@/lib/admin";
import { formatDate } from "@/lib/utils";
import { Flash, Panel } from "@/components/admin/ui";
import { ConfirmForm, DeleteButton, SubmitButton } from "@/components/admin/client";

export const metadata = { title: "Message" };

async function toggleArchive(fd: FormData) {
  "use server";
  const user = await requireUser();
  const id = str(fd, "id");
  const m = await prisma.contactMessage.findUnique({ where: { id } });
  if (m) await prisma.contactMessage.update({ where: { id }, data: { isArchived: !m.isArchived } });
  await audit(user.id, m?.isArchived ? "unarchived" : "archived", "ContactMessage", id);
  done("/admin/inbox", m?.isArchived ? "Moved to inbox" : "Archived");
}
async function markUnread(fd: FormData) {
  "use server";
  await requireUser();
  await prisma.contactMessage.update({ where: { id: str(fd, "id") }, data: { isRead: false } });
  done("/admin/inbox", "Marked as unread");
}
async function remove(fd: FormData) {
  "use server";
  const user = await requireUser();
  await prisma.contactMessage.delete({ where: { id: str(fd, "id") } }).catch(() => null);
  await audit(user.id, "deleted", "ContactMessage", str(fd, "id"));
  done("/admin/inbox", "Message deleted");
}

export default async function MessagePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const m = await prisma.contactMessage.findUnique({ where: { id } });
  if (!m) notFound();
  if (!m.isRead) await prisma.contactMessage.update({ where: { id }, data: { isRead: true } });

  return (
    <>
      <Link href="/admin/inbox" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-navy-900"><ArrowLeft className="size-4" /> Inbox</Link>
      <Flash {...sp} />
      <Panel>
        <div className="flex flex-col gap-4 border-b border-line pb-5 md:flex-row md:items-start md:justify-between">
          <div>
            <h1 className="text-xl font-bold">{m.subject}</h1>
            <p className="mt-1 text-sm text-muted">From <span className="font-semibold text-navy-900">{m.name}</span> · {formatDate(m.createdAt)} {m.createdAt.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</p>
            <div className="mt-3 flex flex-wrap gap-4 text-sm">
              <a href={`mailto:${m.email}`} className="inline-flex items-center gap-1.5 text-brand hover:underline"><Mail className="size-4" /> {m.email}</a>
              {m.phone && <a href={`tel:${m.phone}`} className="inline-flex items-center gap-1.5 text-brand hover:underline"><Phone className="size-4" /> {m.phone}</a>}
            </div>
          </div>
          <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`} className="btn btn-primary btn-sm self-start"><Reply className="size-4" /> Reply</a>
        </div>
        <p className="whitespace-pre-line py-6 text-[0.95rem] leading-relaxed text-ink">{m.message}</p>
        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5 text-sm">
          <form action={toggleArchive}><input type="hidden" name="id" value={m.id} /><SubmitButton variant="outline">{m.isArchived ? "Move to inbox" : "Archive"}</SubmitButton></form>
          <form action={markUnread}><input type="hidden" name="id" value={m.id} /><SubmitButton variant="outline">Mark unread</SubmitButton></form>
          <ConfirmForm action={remove} message="Delete this message permanently?" className="ml-auto"><input type="hidden" name="id" value={m.id} /><DeleteButton /></ConfirmForm>
        </div>
      </Panel>
    </>
  );
}
