import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { audit, requireUser } from "@/lib/auth";
import { done, fail, num, str } from "@/lib/admin";
import { AdminPageHeader, EditLink, Flash, Input, Panel, Select, Table, Textarea } from "@/components/admin/ui";
import { ConfirmForm, DeleteButton, SubmitButton } from "@/components/admin/client";
import { DynamicIcon, ICON_NAMES } from "@/components/site/icons";

export const metadata = { title: "Feature Cards" };

async function save(fd: FormData) {
  "use server";
  const user = await requireUser();
  const id = str(fd, "id");
  const data = { title: str(fd, "title"), description: str(fd, "description"), icon: str(fd, "icon") || "zap", order: num(fd, "order") };
  if (!data.title) fail("/admin/key-features", "Title is required.");
  const f = id ? await prisma.keyFeature.update({ where: { id }, data }) : await prisma.keyFeature.create({ data });
  await audit(user.id, id ? "updated" : "created", "KeyFeature", f.id);
  done("/admin/key-features");
}

async function remove(fd: FormData) {
  "use server";
  const user = await requireUser();
  await prisma.keyFeature.delete({ where: { id: str(fd, "id") } }).catch(() => null);
  await audit(user.id, "deleted", "KeyFeature", str(fd, "id"));
  done("/admin/key-features", "Deleted");
}

export default async function KeyFeatures({ searchParams }: { searchParams: Promise<{ edit?: string; saved?: string; error?: string }> }) {
  const sp = await searchParams;
  const items = await prisma.keyFeature.findMany({ orderBy: { order: "asc" } });
  const editing = items.find((x) => x.id === sp.edit);
  return (
    <>
      <AdminPageHeader title="Feature Cards" description="Cards in the home page “Our Salient Features” panel. The first three (by order) are shown." />
      <Flash saved={sp.saved} error={sp.error} />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Table head={["", "Title", "Description", "Order", ""]} empty={!items.length}>
          {items.map((f) => (
            <tr key={f.id}>
              <td className="w-12 px-5 py-3.5 text-brand"><DynamicIcon name={f.icon} className="size-5" /></td>
              <td className="px-5 py-3.5 font-semibold text-navy-900">{f.title}</td>
              <td className="max-w-xs truncate px-5 py-3.5 text-muted">{f.description}</td>
              <td className="px-5 py-3.5 text-muted">{f.order}</td>
              <td className="space-x-4 whitespace-nowrap px-5 py-3.5 text-right">
                <EditLink href={`/admin/key-features?edit=${f.id}`} />
                <ConfirmForm action={remove}>
                  <input type="hidden" name="id" value={f.id} />
                  <DeleteButton />
                </ConfirmForm>
              </td>
            </tr>
          ))}
        </Table>
        <Panel title={editing ? "Edit card" : "Add card"}>
          <form action={save} key={editing?.id ?? "new"} className="space-y-4">
            {editing && <input type="hidden" name="id" value={editing.id} />}
            <Input label="Title" name="title" defaultValue={editing?.title} placeholder="50.0 MW Output" required />
            <Textarea label="Description" name="description" defaultValue={editing?.description} rows={3} className="[&_textarea]:min-h-0" />
            <div className="grid grid-cols-2 gap-3">
              <Select label="Icon" name="icon" defaultValue={editing?.icon ?? "zap"} options={ICON_NAMES.map((n) => ({ value: n, label: n }))} />
              <Input label="Order" name="order" type="number" defaultValue={editing?.order ?? items.length} />
            </div>
            <div className="flex items-center gap-3">
              <SubmitButton>{editing ? "Update" : "Add card"}</SubmitButton>
              {editing && <Link href="/admin/key-features" className="text-sm text-muted hover:text-navy-900">Cancel</Link>}
            </div>
          </form>
        </Panel>
      </div>
    </>
  );
}
