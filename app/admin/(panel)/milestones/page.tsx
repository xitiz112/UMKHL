import Link from "next/link";
import type { MilestoneStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { audit, requireUser } from "@/lib/auth";
import { done, fail, num, str } from "@/lib/admin";
import { AdminPageHeader, Badge, EditLink, Flash, Input, Panel, Select, Table, Textarea } from "@/components/admin/ui";
import { ConfirmForm, DeleteButton, SubmitButton } from "@/components/admin/client";

export const metadata = { title: "Milestones" };
const STATUSES: MilestoneStatus[] = ["COMPLETED", "IN_PROGRESS", "UPCOMING"];

async function save(fd: FormData) {
  "use server";
  const user = await requireUser();
  const id = str(fd, "id");
  const status = (STATUSES.includes(str(fd, "status") as MilestoneStatus) ? str(fd, "status") : "UPCOMING") as MilestoneStatus;
  const data = { title: str(fd, "title"), dateLabel: str(fd, "dateLabel"), metric: str(fd, "metric"), gate: str(fd, "gate"), gateDetail: str(fd, "gateDetail"), status, description: str(fd, "description") || null, order: num(fd, "order") };
  if (!data.title) fail("/admin/milestones", "Title is required.");
  const m = id ? await prisma.milestone.update({ where: { id }, data }) : await prisma.milestone.create({ data });
  await audit(user.id, id ? "updated" : "created", "Milestone", m.id);
  done("/admin/milestones");
}

async function remove(fd: FormData) {
  "use server";
  const user = await requireUser();
  await prisma.milestone.delete({ where: { id: str(fd, "id") } }).catch(() => null);
  await audit(user.id, "deleted", "Milestone", str(fd, "id"));
  done("/admin/milestones", "Deleted");
}

export default async function Milestones({ searchParams }: { searchParams: Promise<{ edit?: string; saved?: string; error?: string }> }) {
  const sp = await searchParams;
  const items = await prisma.milestone.findMany({ orderBy: { order: "asc" } });
  const editing = items.find((x) => x.id === sp.edit);
  const tone = { COMPLETED: "green", IN_PROGRESS: "red", UPCOMING: "neutral" } as const;
  return (
    <>
      <AdminPageHeader title="Milestones" description="Roadmap on the home page and the timeline on the Company Profile page. Mark exactly one milestone as in progress to highlight the critical path." />
      <Flash saved={sp.saved} error={sp.error} />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Table head={["Milestone", "Date", "Status", "Order", ""]} empty={!items.length}>
          {items.map((m) => (
            <tr key={m.id}>
              <td className="px-5 py-3.5 font-semibold text-navy-900">{m.title}</td>
              <td className="px-5 py-3.5 text-muted">{m.dateLabel || "—"}</td>
              <td className="px-5 py-3.5"><Badge tone={tone[m.status]}>{m.status.replace("_", " ").toLowerCase()}</Badge></td>
              <td className="px-5 py-3.5 text-muted">{m.order}</td>
              <td className="space-x-4 whitespace-nowrap px-5 py-3.5 text-right">
                <EditLink href={`/admin/milestones?edit=${m.id}`} />
                <ConfirmForm action={remove}>
                  <input type="hidden" name="id" value={m.id} />
                  <DeleteButton />
                </ConfirmForm>
              </td>
            </tr>
          ))}
        </Table>
        <Panel title={editing ? "Edit milestone" : "Add milestone"}>
          <form action={save} key={editing?.id ?? "new"} className="space-y-4">
            {editing && <input type="hidden" name="id" value={editing.id} />}
            <Input label="Title" name="title" defaultValue={editing?.title} required />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Date label" name="dateLabel" defaultValue={editing?.dateLabel} placeholder="Q2 2021" />
              <Input label="Metric" name="metric" defaultValue={editing?.metric} placeholder="100% Valid" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input label="Gate" name="gate" defaultValue={editing?.gate} placeholder="Feasibility Gate" />
              <Input label="Gate detail" name="gateDetail" defaultValue={editing?.gateDetail} placeholder="DPR Clearance" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Select label="Status" name="status" defaultValue={editing?.status ?? "UPCOMING"} options={STATUSES.map((s) => ({ value: s, label: s.replace("_", " ").toLowerCase() }))} />
              <Input label="Order" name="order" type="number" defaultValue={editing?.order ?? items.length} />
            </div>
            <Textarea label="Description" name="description" defaultValue={editing?.description ?? ""} rows={3} className="[&_textarea]:min-h-0" />
            <div className="flex items-center gap-3">
              <SubmitButton>{editing ? "Update" : "Add milestone"}</SubmitButton>
              {editing && <Link href="/admin/milestones" className="text-sm text-muted hover:text-navy-900">Cancel</Link>}
            </div>
          </form>
        </Panel>
      </div>
    </>
  );
}
