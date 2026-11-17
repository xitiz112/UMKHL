import Link from "next/link";
import { UserRound } from "lucide-react";
import type { TeamGroup } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { audit, requireUser } from "@/lib/auth";
import { bool, done, fail, num, str } from "@/lib/admin";
import { deleteUpload, fileFrom, saveUpload, UploadError } from "@/lib/storage";
import { AdminPageHeader, Badge, Checkbox, EditLink, FileInput, Flash, Input, Panel, Select, Table, Textarea } from "@/components/admin/ui";
import { ConfirmForm, DeleteButton, SubmitButton } from "@/components/admin/client";

export const metadata = { title: "Team" };

const GROUP_LABEL: Record<TeamGroup, string> = { BOARD: "Board", MANAGEMENT: "Management", TECHNICAL: "Technical" };

async function save(fd: FormData) {
  "use server";
  const user = await requireUser();
  const id = str(fd, "id");
  const back = id ? `/admin/team?edit=${id}` : "/admin/team";
  const g = str(fd, "group");
  const group: TeamGroup = g === "MANAGEMENT" || g === "TECHNICAL" ? g : "BOARD";
  const name = str(fd, "name");
  const designation = str(fd, "designation");
  if (!name || !designation) fail(back, "Name and designation are required.");

  const existing = id ? await prisma.teamMember.findUnique({ where: { id } }) : null;
  let photoUrl = existing?.photoUrl ?? null;
  const file = fileFrom(fd, "photo");
  try {
    if (file) {
      await deleteUpload(photoUrl);
      photoUrl = (await saveUpload(file, "image")).url;
    } else if (bool(fd, "removePhoto")) {
      await deleteUpload(photoUrl);
      photoUrl = null;
    }
  } catch (e) {
    if (e instanceof UploadError) fail(back, e.message);
    throw e;
  }

  const data = { name, designation, group, badge: str(fd, "badge") || null, photoUrl, bio: str(fd, "bio") || null, order: num(fd, "order"), active: bool(fd, "active") };
  const m = id ? await prisma.teamMember.update({ where: { id }, data }) : await prisma.teamMember.create({ data });
  await audit(user.id, id ? "updated" : "created", "TeamMember", m.id);
  done("/admin/team");
}

async function remove(fd: FormData) {
  "use server";
  const user = await requireUser();
  const m = await prisma.teamMember.delete({ where: { id: str(fd, "id") } }).catch(() => null);
  if (m) await deleteUpload(m.photoUrl);
  await audit(user.id, "deleted", "TeamMember", str(fd, "id"));
  done("/admin/team", "Member removed");
}

export default async function Team({ searchParams }: { searchParams: Promise<{ edit?: string; saved?: string; error?: string }> }) {
  const sp = await searchParams;
  const items = await prisma.teamMember.findMany({ orderBy: [{ group: "asc" }, { order: "asc" }] });
  const editing = items.find((x) => x.id === sp.edit);
  return (
    <>
      <AdminPageHeader title="Team" description="Board of Directors, Management Team and Technical Team profiles shown on the Our Team page." />
      <Flash saved={sp.saved} error={sp.error} />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Table head={["", "Name", "Group", "Order", ""]} empty={!items.length}>
          {items.map((m) => (
            <tr key={m.id}>
              <td className="w-14 px-5 py-3">
                {m.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.photoUrl} alt="" className="size-9 rounded-full object-cover" />
                ) : (
                  <span className="grid size-9 place-items-center rounded-full bg-surface text-muted"><UserRound className="size-4" /></span>
                )}
              </td>
              <td className="px-5 py-3">
                <p className="font-semibold text-navy-900">{m.name} {!m.active && <Badge>Hidden</Badge>}</p>
                <p className="text-xs text-muted">{m.designation}</p>
              </td>
              <td className="px-5 py-3"><Badge tone={m.group === "BOARD" ? "blue" : "neutral"}>{GROUP_LABEL[m.group]}</Badge></td>
              <td className="px-5 py-3 text-muted">{m.order}</td>
              <td className="space-x-4 whitespace-nowrap px-5 py-3 text-right">
                <EditLink href={`/admin/team?edit=${m.id}`} />
                <ConfirmForm action={remove}>
                  <input type="hidden" name="id" value={m.id} />
                  <DeleteButton />
                </ConfirmForm>
              </td>
            </tr>
          ))}
        </Table>
        <Panel title={editing ? "Edit member" : "Add member"}>
          <form action={save} key={editing?.id ?? "new"} className="space-y-4">
            {editing && <input type="hidden" name="id" value={editing.id} />}
            <Input label="Full name" name="name" defaultValue={editing?.name} required />
            <Input label="Designation" name="designation" defaultValue={editing?.designation} placeholder="Chairman" required />
            <div className="grid grid-cols-2 gap-3">
              <Select label="Group" name="group" defaultValue={editing?.group ?? "BOARD"} options={Object.entries(GROUP_LABEL).map(([value, label]) => ({ value, label }))} />
              <Input label="Order" name="order" type="number" defaultValue={editing?.order ?? items.length} />
            </div>
            <Input label="Photo tag" name="badge" defaultValue={editing?.badge ?? ""} placeholder="Chair, CFO, ESG…" maxLength={14} />
            <Textarea label="Short bio" name="bio" defaultValue={editing?.bio ?? ""} rows={4} />
            <FileInput label="Photo" name="photo" accept="image/jpeg,image/png,image/webp" current={editing?.photoUrl} hint="Portrait (4:5) works best · max 8 MB" />
            {editing?.photoUrl && <Checkbox label="Remove photo" name="removePhoto" />}
            <div><Checkbox label="Visible on website" name="active" defaultChecked={editing?.active ?? true} /></div>
            <div className="flex items-center gap-3">
              <SubmitButton>{editing ? "Update" : "Add member"}</SubmitButton>
              {editing && <Link href="/admin/team" className="text-sm text-muted hover:text-navy-900">Cancel</Link>}
            </div>
          </form>
        </Panel>
      </div>
    </>
  );
}
