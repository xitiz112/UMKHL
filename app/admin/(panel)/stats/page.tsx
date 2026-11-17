import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { audit, requireUser } from "@/lib/auth";
import { done, fail, num, str } from "@/lib/admin";
import { AdminPageHeader, EditLink, Flash, Input, Panel, Select, Table, Textarea } from "@/components/admin/ui";
import { ConfirmForm, DeleteButton, SubmitButton } from "@/components/admin/client";
import { DynamicIcon, ICON_NAMES } from "@/components/site/icons";

export const metadata = { title: "Key Stats" };

async function save(fd: FormData) {
  "use server";
  const user = await requireUser();
  const id = str(fd, "id");
  const data = { label: str(fd, "label"), value: str(fd, "value"), unit: str(fd, "unit"), description: str(fd, "description"), icon: str(fd, "icon") || "zap", order: num(fd, "order") };
  if (!data.label || !data.value) fail("/admin/stats", "Label and value are required.");
  const s = id ? await prisma.stat.update({ where: { id }, data }) : await prisma.stat.create({ data });
  await audit(user.id, id ? "updated" : "created", "Stat", s.id);
  done("/admin/stats");
}

async function remove(fd: FormData) {
  "use server";
  const user = await requireUser();
  await prisma.stat.delete({ where: { id: str(fd, "id") } }).catch(() => null);
  await audit(user.id, "deleted", "Stat", str(fd, "id"));
  done("/admin/stats", "Deleted");
}

export default async function Stats({ searchParams }: { searchParams: Promise<{ edit?: string; saved?: string; error?: string }> }) {
  const sp = await searchParams;
  const items = await prisma.stat.findMany({ orderBy: { order: "asc" } });
  const editing = items.find((x) => x.id === sp.edit);
  return (
    <>
      <AdminPageHeader title="Key Stats" description="Headline figures. The first four (by order) appear as cards on the home page; all appear on the Project page." />
      <Flash saved={sp.saved} error={sp.error} />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Table head={["", "Label", "Value", "Order", ""]} empty={!items.length}>
          {items.map((s) => (
            <tr key={s.id}>
              <td className="w-12 px-5 py-3.5 text-brand"><DynamicIcon name={s.icon} className="size-5" /></td>
              <td className="px-5 py-3.5 font-semibold text-navy-900">{s.label}</td>
              <td className="px-5 py-3.5 text-muted">{s.value} {s.unit}</td>
              <td className="px-5 py-3.5 text-muted">{s.order}</td>
              <td className="space-x-4 whitespace-nowrap px-5 py-3.5 text-right">
                <EditLink href={`/admin/stats?edit=${s.id}`} />
                <ConfirmForm action={remove}>
                  <input type="hidden" name="id" value={s.id} />
                  <DeleteButton />
                </ConfirmForm>
              </td>
            </tr>
          ))}
        </Table>
        <Panel title={editing ? "Edit stat" : "Add stat"}>
          <form action={save} key={editing?.id ?? "new"} className="space-y-4">
            {editing && <input type="hidden" name="id" value={editing.id} />}
            <Input label="Label" name="label" defaultValue={editing?.label} placeholder="Installed Capacity" required />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Value" name="value" defaultValue={editing?.value} placeholder="50" required hint="Numbers animate." />
              <Input label="Unit" name="unit" defaultValue={editing?.unit} placeholder="MW" />
            </div>
            <Textarea label="Description" name="description" defaultValue={editing?.description} rows={3} className="[&_textarea]:min-h-0" hint="Shown on home page cards." />
            <div className="grid grid-cols-2 gap-3">
              <Select label="Icon" name="icon" defaultValue={editing?.icon ?? "zap"} options={ICON_NAMES.map((n) => ({ value: n, label: n }))} />
              <Input label="Order" name="order" type="number" defaultValue={editing?.order ?? items.length} />
            </div>
            <div className="flex items-center gap-3">
              <SubmitButton>{editing ? "Update" : "Add stat"}</SubmitButton>
              {editing && <Link href="/admin/stats" className="text-sm text-muted hover:text-navy-900">Cancel</Link>}
            </div>
          </form>
        </Panel>
      </div>
    </>
  );
}
