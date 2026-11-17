import Link from "next/link";
import type { PartnerType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { audit, requireUser } from "@/lib/auth";
import { bool, done, fail, num, str } from "@/lib/admin";
import { deleteUpload, fileFrom, saveUpload, UploadError } from "@/lib/storage";
import { AdminPageHeader, Badge, Checkbox, EditLink, FileInput, Flash, Input, Panel, Select, Table, Textarea } from "@/components/admin/ui";
import { ConfirmForm, DeleteButton, SubmitButton } from "@/components/admin/client";

export const metadata = { title: "Partners" };

async function save(fd: FormData) {
  "use server";
  const user = await requireUser();
  const id = str(fd, "id");
  const back = id ? `/admin/partners?edit=${id}` : "/admin/partners";
  const name = str(fd, "name");
  if (!name) fail(back, "Name is required.");
  const website = str(fd, "website");
  if (website && !/^https?:\/\//.test(website)) fail(back, "Website must start with http:// or https://");

  const existing = id ? await prisma.partner.findUnique({ where: { id } }) : null;
  let logoUrl = existing?.logoUrl ?? null;
  const file = fileFrom(fd, "logo");
  try {
    if (file) {
      await deleteUpload(logoUrl);
      logoUrl = (await saveUpload(file, "image")).url;
    } else if (bool(fd, "removeLogo")) {
      await deleteUpload(logoUrl);
      logoUrl = null;
    }
  } catch (e) {
    if (e instanceof UploadError) fail(back, e.message);
    throw e;
  }

  const data = {
    name,
    type: (str(fd, "type") === "CONTRACTOR" ? "CONTRACTOR" : "BANK") as PartnerType,
    shortName: str(fd, "shortName"),
    role: str(fd, "role"),
    description: str(fd, "description"),
    tag: str(fd, "tag"),
    website: website || null,
    logoUrl,
    order: num(fd, "order"),
    active: bool(fd, "active"),
  };
  const p = id ? await prisma.partner.update({ where: { id }, data }) : await prisma.partner.create({ data });
  await audit(user.id, id ? "updated" : "created", "Partner", p.id);
  done("/admin/partners");
}

async function remove(fd: FormData) {
  "use server";
  const user = await requireUser();
  const p = await prisma.partner.delete({ where: { id: str(fd, "id") } }).catch(() => null);
  if (p) await deleteUpload(p.logoUrl);
  await audit(user.id, "deleted", "Partner", str(fd, "id"));
  done("/admin/partners", "Partner removed");
}

export default async function Partners({ searchParams }: { searchParams: Promise<{ edit?: string; saved?: string; error?: string }> }) {
  const sp = await searchParams;
  const items = await prisma.partner.findMany({ orderBy: [{ type: "asc" }, { order: "asc" }] });
  const editing = items.find((x) => x.id === sp.edit);
  return (
    <>
      <AdminPageHeader title="Partners" description="Banking and contracting partners shown on the home page." />
      <Flash saved={sp.saved} error={sp.error} />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Table head={["", "Name", "Type", "Order", ""]} empty={!items.length}>
          {items.map((p) => (
            <tr key={p.id}>
              <td className="w-16 px-5 py-3">
                {p.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.logoUrl} alt="" className="h-8 w-12 object-contain" />
                ) : (
                  <span className="font-display text-xs font-bold text-brand">{p.shortName || "—"}</span>
                )}
              </td>
              <td className="px-5 py-3">
                <p className="font-semibold text-navy-900">{p.name} {!p.active && <Badge>Hidden</Badge>}</p>
                <p className="text-xs text-muted">{p.role || p.tag}</p>
              </td>
              <td className="px-5 py-3"><Badge tone={p.type === "BANK" ? "blue" : "neutral"}>{p.type === "BANK" ? "Bank" : "Contractor"}</Badge></td>
              <td className="px-5 py-3 text-muted">{p.order}</td>
              <td className="space-x-4 whitespace-nowrap px-5 py-3 text-right">
                <EditLink href={`/admin/partners?edit=${p.id}`} />
                <ConfirmForm action={remove}>
                  <input type="hidden" name="id" value={p.id} />
                  <DeleteButton />
                </ConfirmForm>
              </td>
            </tr>
          ))}
        </Table>
        <Panel title={editing ? "Edit partner" : "Add partner"}>
          <form action={save} key={editing?.id ?? "new"} className="space-y-4">
            {editing && <input type="hidden" name="id" value={editing.id} />}
            <Input label="Name" name="name" defaultValue={editing?.name} required />
            <div className="grid grid-cols-2 gap-3">
              <Select label="Type" name="type" defaultValue={editing?.type ?? "BANK"} options={[{ value: "BANK", label: "Bank" }, { value: "CONTRACTOR", label: "Contractor" }]} />
              <Input label="Order" name="order" type="number" defaultValue={editing?.order ?? items.length} />
            </div>
            <Input label="Role (banks)" name="role" defaultValue={editing?.role} placeholder="Lead Arranger" />
            <Input label="Short name (contractors)" name="shortName" defaultValue={editing?.shortName} placeholder="TRC" hint="Shown when no logo is uploaded." />
            <Textarea label="Description (contractors)" name="description" defaultValue={editing?.description} rows={2} className="[&_textarea]:min-h-0" />
            <Input label="Tag (contractors)" name="tag" defaultValue={editing?.tag} placeholder="Civil Contract: Active" />
            <Input label="Website" name="website" defaultValue={editing?.website ?? ""} placeholder="https://…" />
            <FileInput label="Logo (optional)" name="logo" accept="image/png,image/webp,image/jpeg" current={editing?.logoUrl} hint="Transparent PNG works best." />
            {editing?.logoUrl && <Checkbox label="Remove logo" name="removeLogo" />}
            <div><Checkbox label="Visible on website" name="active" defaultChecked={editing?.active ?? true} /></div>
            <div className="flex items-center gap-3">
              <SubmitButton>{editing ? "Update" : "Add partner"}</SubmitButton>
              {editing && <Link href="/admin/partners" className="text-sm text-muted hover:text-navy-900">Cancel</Link>}
            </div>
          </form>
        </Panel>
      </div>
    </>
  );
}
