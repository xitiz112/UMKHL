import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { audit, requireUser } from "@/lib/auth";
import { done, fail, str } from "@/lib/admin";
import { deleteUpload, fileFrom, saveUpload, UploadError } from "@/lib/storage";
import { formatBytes, formatDate } from "@/lib/utils";
import { AdminPageHeader, EditLink, FileInput, Flash, Input, Panel, Table } from "@/components/admin/ui";
import { ConfirmForm, DeleteButton, SubmitButton } from "@/components/admin/client";

export const metadata = { title: "Downloads" };

async function save(fd: FormData) {
  "use server";
  const user = await requireUser();
  const id = str(fd, "id");
  const back = id ? `/admin/downloads?edit=${id}` : "/admin/downloads";
  const title = str(fd, "title");
  if (!title) fail(back, "Title is required.");
  const file = fileFrom(fd, "file");
  if (!id && !file) fail(back, "Please choose a file to upload.");
  const dateRaw = str(fd, "publishedAt");
  const publishedAt = dateRaw ? new Date(dateRaw) : new Date();

  let upload: Awaited<ReturnType<typeof saveUpload>> | null = null;
  try {
    if (file) upload = await saveUpload(file, "document");
  } catch (e) {
    if (e instanceof UploadError) fail(back, e.message);
    throw e;
  }

  const base = { title, category: str(fd, "category") || "General", publishedAt };
  if (id) {
    const existing = await prisma.document.findUnique({ where: { id } });
    if (upload) await deleteUpload(existing?.fileUrl);
    await prisma.document.update({ where: { id }, data: { ...base, ...(upload ? { fileUrl: upload.url, fileSize: upload.size, mimeType: upload.mimeType } : {}) } });
  } else if (upload) {
    await prisma.document.create({ data: { ...base, fileUrl: upload.url, fileSize: upload.size, mimeType: upload.mimeType } });
  }
  await audit(user.id, id ? "updated" : "uploaded", "Document", id || undefined);
  done("/admin/downloads");
}

async function remove(fd: FormData) {
  "use server";
  const user = await requireUser();
  const doc = await prisma.document.delete({ where: { id: str(fd, "id") } }).catch(() => null);
  if (doc) await deleteUpload(doc.fileUrl);
  await audit(user.id, "deleted", "Document", str(fd, "id"));
  done("/admin/downloads", "Document deleted");
}

export default async function Downloads({ searchParams }: { searchParams: Promise<{ edit?: string; saved?: string; error?: string }> }) {
  const sp = await searchParams;
  const items = await prisma.document.findMany({ orderBy: { publishedAt: "desc" } });
  const editing = items.find((x) => x.id === sp.edit);
  const categories = [...new Set(["Company Profile", "Annual Report", "Notice", ...items.map((i) => i.category)])];
  return (
    <>
      <AdminPageHeader title="Downloads" description="Public documents: company profile, reports and notices." />
      <Flash saved={sp.saved} error={sp.error} />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Table head={["Title", "Category", "Size", "Date", ""]} empty={!items.length}>
          {items.map((d) => (
            <tr key={d.id}>
              <td className="px-5 py-3.5 font-semibold text-navy-900">
                <a href={d.fileUrl} target="_blank" rel="noreferrer" className="hover:text-brand">{d.title}</a>
              </td>
              <td className="px-5 py-3.5 text-muted">{d.category}</td>
              <td className="px-5 py-3.5 text-muted">{formatBytes(d.fileSize)}</td>
              <td className="px-5 py-3.5 text-muted">{formatDate(d.publishedAt)}</td>
              <td className="space-x-4 whitespace-nowrap px-5 py-3.5 text-right">
                <EditLink href={`/admin/downloads?edit=${d.id}`} />
                <ConfirmForm action={remove}>
                  <input type="hidden" name="id" value={d.id} />
                  <DeleteButton />
                </ConfirmForm>
              </td>
            </tr>
          ))}
        </Table>
        <Panel title={editing ? "Edit document" : "Upload document"}>
          <form action={save} key={editing?.id ?? "new"} className="space-y-4">
            {editing && <input type="hidden" name="id" value={editing.id} />}
            <Input label="Title" name="title" defaultValue={editing?.title} required />
            <Input label="Category" name="category" defaultValue={editing?.category ?? "Notice"} list="doc-cats" />
            <datalist id="doc-cats">{categories.map((c) => <option key={c} value={c} />)}</datalist>
            <Input label="Date" name="publishedAt" type="date" defaultValue={(editing?.publishedAt ?? new Date()).toISOString().slice(0, 10)} />
            <FileInput label={editing ? "Replace file (optional)" : "File"} name="file" accept=".pdf,.doc,.docx,.xls,.xlsx" hint="PDF, Word or Excel · max 20 MB" />
            <div className="flex items-center gap-3">
              <SubmitButton>{editing ? "Update" : "Upload"}</SubmitButton>
              {editing && <Link href="/admin/downloads" className="text-sm text-muted hover:text-navy-900">Cancel</Link>}
            </div>
          </form>
          <p className="mt-5 border-t border-line pt-4 text-xs text-muted">Tip: copy a document&apos;s link into <Link href="/admin/settings" className="text-brand">Site Settings → Company profile URL</Link> to power the header button.</p>
        </Panel>
      </div>
    </>
  );
}
