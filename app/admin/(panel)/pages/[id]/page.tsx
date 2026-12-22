import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { attempt, done, formInput, str } from "@/lib/admin";
import { pages } from "@/lib/services";
import { AdminPageHeader, Flash, Input, Panel, Textarea } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/client";
import { MarkdownEditor } from "@/components/admin/MarkdownEditor";

export const metadata = { title: "Edit page" };

async function save(fd: FormData) {
  "use server";
  const user = await requireUser();
  const id = str(fd, "id");
  await attempt(`/admin/pages/${id}`, () => pages.update(id, formInput(fd), user));
  done(`/admin/pages/${id}`, "Page saved");
}

export default async function EditPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const page = await pages.get(id);
  if (!page) notFound();
  return (
    <>
      <Link href="/admin/pages" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-navy-900"><ArrowLeft className="size-4" /> All pages</Link>
      <AdminPageHeader title={`Edit: ${page.title}`} />
      <Flash {...sp} />
      <form action={save} key={page.updatedAt.toISOString()} className="space-y-6">
        <input type="hidden" name="id" value={page.id} />
        <Panel>
          <div className="space-y-5">
            <Input label="Title" name="title" defaultValue={page.title} required />
            <MarkdownEditor name="content" label="Content" defaultValue={page.content} rows={18} />
          </div>
        </Panel>
        <Panel title="SEO (optional)">
          <div className="grid gap-5 md:grid-cols-2">
            <Input label="SEO title" name="seoTitle" defaultValue={page.seoTitle ?? ""} />
            <Textarea label="Meta description" name="seoDescription" defaultValue={page.seoDescription ?? ""} rows={2} className="[&_textarea]:min-h-0" />
          </div>
        </Panel>
        <SubmitButton />
      </form>
    </>
  );
}
