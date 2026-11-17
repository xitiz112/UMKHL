import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { audit, requireUser } from "@/lib/auth";
import { done, fail, str } from "@/lib/admin";
import { slugify } from "@/lib/utils";
import { AdminPageHeader, EditLink, Flash, Input, Panel, Table } from "@/components/admin/ui";
import { ConfirmForm, DeleteButton, SubmitButton } from "@/components/admin/client";

export const metadata = { title: "Categories" };

async function save(fd: FormData) {
  "use server";
  const user = await requireUser();
  const id = str(fd, "id");
  const name = str(fd, "name");
  if (name.length < 2) fail("/admin/categories", "Name is required.");
  const slug = slugify(str(fd, "slug") || name);
  const clash = await prisma.category.findFirst({ where: { slug, NOT: id ? { id } : undefined } });
  if (clash) fail("/admin/categories", "A category with this slug already exists.");
  const c = id ? await prisma.category.update({ where: { id }, data: { name, slug } }) : await prisma.category.create({ data: { name, slug } });
  await audit(user.id, id ? "updated" : "created", "Category", c.id);
  done("/admin/categories");
}

async function remove(fd: FormData) {
  "use server";
  const user = await requireUser();
  await prisma.category.delete({ where: { id: str(fd, "id") } }).catch(() => null);
  await audit(user.id, "deleted", "Category", str(fd, "id"));
  done("/admin/categories", "Category deleted");
}

export default async function Categories({ searchParams }: { searchParams: Promise<{ edit?: string; saved?: string; error?: string }> }) {
  const sp = await searchParams;
  const items = await prisma.category.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { posts: true } } } });
  const editing = items.find((c) => c.id === sp.edit);
  return (
    <>
      <AdminPageHeader title="Categories" description="Group news posts (e.g. News, Notice, Press Release, CSR)." />
      <Flash saved={sp.saved} error={sp.error} />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Table head={["Name", "Slug", "Posts", ""]} empty={!items.length}>
          {items.map((c) => (
            <tr key={c.id}>
              <td className="px-5 py-3.5 font-semibold text-navy-900">{c.name}</td>
              <td className="px-5 py-3.5 text-muted">{c.slug}</td>
              <td className="px-5 py-3.5 text-muted">{c._count.posts}</td>
              <td className="space-x-4 whitespace-nowrap px-5 py-3.5 text-right">
                <EditLink href={`/admin/categories?edit=${c.id}`} />
                <ConfirmForm action={remove} message="Delete this category? Posts will become uncategorised.">
                  <input type="hidden" name="id" value={c.id} />
                  <DeleteButton />
                </ConfirmForm>
              </td>
            </tr>
          ))}
        </Table>
        <Panel title={editing ? "Edit category" : "Add category"}>
          <form action={save} key={editing?.id ?? "new"} className="space-y-4">
            {editing && <input type="hidden" name="id" value={editing.id} />}
            <Input label="Name" name="name" defaultValue={editing?.name} required />
            <Input label="Slug" name="slug" defaultValue={editing?.slug} hint="Optional. Generated from name." />
            <div className="flex items-center gap-3">
              <SubmitButton>{editing ? "Update" : "Add category"}</SubmitButton>
              {editing && <Link href="/admin/categories" className="text-sm text-muted hover:text-navy-900">Cancel</Link>}
            </div>
          </form>
        </Panel>
      </div>
    </>
  );
}
