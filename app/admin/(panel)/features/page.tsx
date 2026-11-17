import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { audit, requireUser } from "@/lib/auth";
import { bool, done, fail, num, str } from "@/lib/admin";
import { AdminPageHeader, Badge, Checkbox, EditLink, Flash, Input, Panel, Table } from "@/components/admin/ui";
import { ConfirmForm, DeleteButton, SubmitButton } from "@/components/admin/client";

export const metadata = { title: "Salient Features" };

async function save(fd: FormData) {
  "use server";
  const user = await requireUser();
  const id = str(fd, "id");
  const data = { group: str(fd, "group"), parameter: str(fd, "parameter"), value: str(fd, "value"), unit: str(fd, "unit"), highlight: bool(fd, "highlight"), order: num(fd, "order") };
  if (!data.group || !data.parameter || !data.value) fail("/admin/features", "Group, parameter and value are required.");
  const f = id ? await prisma.salientFeature.update({ where: { id }, data }) : await prisma.salientFeature.create({ data });
  await audit(user.id, id ? "updated" : "created", "SalientFeature", f.id);
  done("/admin/features");
}

async function remove(fd: FormData) {
  "use server";
  const user = await requireUser();
  await prisma.salientFeature.delete({ where: { id: str(fd, "id") } }).catch(() => null);
  await audit(user.id, "deleted", "SalientFeature", str(fd, "id"));
  done("/admin/features", "Deleted");
}

export default async function Features({ searchParams }: { searchParams: Promise<{ edit?: string; saved?: string; error?: string }> }) {
  const sp = await searchParams;
  const items = await prisma.salientFeature.findMany({ orderBy: { order: "asc" } });
  const editing = items.find((x) => x.id === sp.edit);
  const groups = [...new Set(items.map((i) => i.group))];
  return (
    <>
      <AdminPageHeader title="Salient Features" description="Technical data table on the Project page. Highlighted rows (max 4) appear on the home page." />
      <Flash saved={sp.saved} error={sp.error} />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Table head={["Group", "Parameter", "Value", "Order", ""]} empty={!items.length}>
          {items.map((f) => (
            <tr key={f.id}>
              <td className="px-5 py-3.5 text-muted">{f.group}</td>
              <td className="px-5 py-3.5 font-semibold text-navy-900">
                {f.parameter} {f.highlight && <Badge tone="blue">Home</Badge>}
              </td>
              <td className="px-5 py-3.5 text-muted">{f.value} {f.unit}</td>
              <td className="px-5 py-3.5 text-muted">{f.order}</td>
              <td className="space-x-4 whitespace-nowrap px-5 py-3.5 text-right">
                <EditLink href={`/admin/features?edit=${f.id}`} />
                <ConfirmForm action={remove}>
                  <input type="hidden" name="id" value={f.id} />
                  <DeleteButton />
                </ConfirmForm>
              </td>
            </tr>
          ))}
        </Table>
        <Panel title={editing ? "Edit feature" : "Add feature"}>
          <form action={save} key={editing?.id ?? "new"} className="space-y-4">
            {editing && <input type="hidden" name="id" value={editing.id} />}
            <Input label="Group" name="group" defaultValue={editing?.group} list="feature-groups" placeholder="Generation" required />
            <datalist id="feature-groups">{groups.map((g) => <option key={g} value={g} />)}</datalist>
            <Input label="Parameter" name="parameter" defaultValue={editing?.parameter} placeholder="Installed capacity" required />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Value" name="value" defaultValue={editing?.value} required />
              <Input label="Unit" name="unit" defaultValue={editing?.unit} />
            </div>
            <Input label="Order" name="order" type="number" defaultValue={editing?.order ?? items.length} />
            <Checkbox label="Highlight on home page" name="highlight" defaultChecked={editing?.highlight} />
            <div className="flex items-center gap-3">
              <SubmitButton>{editing ? "Update" : "Add feature"}</SubmitButton>
              {editing && <Link href="/admin/features" className="text-sm text-muted hover:text-navy-900">Cancel</Link>}
            </div>
          </form>
        </Panel>
      </div>
    </>
  );
}
