import Link from "next/link";
import bcrypt from "bcryptjs";
import type { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { audit, requireUser } from "@/lib/auth";
import { bool, done, fail, str } from "@/lib/admin";
import { formatDate } from "@/lib/utils";
import { AdminPageHeader, Badge, Checkbox, EditLink, Flash, Input, Panel, Select, Table } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/client";

export const metadata = { title: "Users" };

async function save(fd: FormData) {
  "use server";
  const me = await requireUser(["SUPER_ADMIN"]);
  const id = str(fd, "id");
  const back = id ? `/admin/users?edit=${id}` : "/admin/users";
  const name = str(fd, "name");
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  const role = (str(fd, "role") === "SUPER_ADMIN" ? "SUPER_ADMIN" : "EDITOR") as Role;
  const active = bool(fd, "active");

  if (!name || !/^\S+@\S+\.\S+$/.test(email)) fail(back, "Name and a valid email are required.");
  if (!id && password.length < 10) fail(back, "Password must be at least 10 characters.");
  if (id && password && password.length < 10) fail(back, "New password must be at least 10 characters.");
  if (id === me.id && (role !== "SUPER_ADMIN" || !active)) fail(back, "You can't demote or deactivate your own account.");
  if (await prisma.user.findFirst({ where: { email, NOT: id ? { id } : undefined } })) fail(back, "Another user already uses this email.");

  const data = { name, email, role, active, ...(password ? { passwordHash: await bcrypt.hash(password, 12) } : {}) };
  const u = id ? await prisma.user.update({ where: { id }, data }) : await prisma.user.create({ data: { ...data, passwordHash: await bcrypt.hash(password, 12) } });
  await audit(me.id, id ? "updated" : "created", "User", u.id);
  done("/admin/users");
}

export default async function Users({ searchParams }: { searchParams: Promise<{ edit?: string; saved?: string; error?: string }> }) {
  const me = await requireUser(["SUPER_ADMIN"]);
  const sp = await searchParams;
  const users = await prisma.user.findMany({ orderBy: { createdAt: "asc" } });
  const editing = users.find((u) => u.id === sp.edit);
  return (
    <>
      <AdminPageHeader title="Users" description="Admin accounts. Super admins can manage users; editors manage content." />
      <Flash saved={sp.saved} error={sp.error} />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Table head={["Name", "Role", "Status", "Created", ""]}>
          {users.map((u) => (
            <tr key={u.id}>
              <td className="px-5 py-3.5">
                <p className="font-semibold text-navy-900">{u.name} {u.id === me.id && <span className="text-xs font-normal text-muted">(you)</span>}</p>
                <p className="text-xs text-muted">{u.email}</p>
              </td>
              <td className="px-5 py-3.5"><Badge tone={u.role === "SUPER_ADMIN" ? "blue" : "neutral"}>{u.role === "SUPER_ADMIN" ? "Super admin" : "Editor"}</Badge></td>
              <td className="px-5 py-3.5">{u.active ? <Badge tone="green">Active</Badge> : <Badge tone="red">Disabled</Badge>}</td>
              <td className="px-5 py-3.5 text-muted">{formatDate(u.createdAt)}</td>
              <td className="px-5 py-3.5 text-right"><EditLink href={`/admin/users?edit=${u.id}`} /></td>
            </tr>
          ))}
        </Table>
        <Panel title={editing ? "Edit user" : "Add user"}>
          <form action={save} key={editing?.id ?? "new"} className="space-y-4">
            {editing && <input type="hidden" name="id" value={editing.id} />}
            <Input label="Name" name="name" defaultValue={editing?.name} required />
            <Input label="Email" name="email" type="email" defaultValue={editing?.email} required />
            <Input label={editing ? "New password (optional)" : "Password"} name="password" type="password" autoComplete="new-password" minLength={10} hint="At least 10 characters." />
            <Select label="Role" name="role" defaultValue={editing?.role ?? "EDITOR"} options={[{ value: "EDITOR", label: "Editor" }, { value: "SUPER_ADMIN", label: "Super admin" }]} />
            <Checkbox label="Active" name="active" defaultChecked={editing?.active ?? true} />
            <div className="flex items-center gap-3">
              <SubmitButton>{editing ? "Update" : "Create user"}</SubmitButton>
              {editing && <Link href="/admin/users" className="text-sm text-muted hover:text-navy-900">Cancel</Link>}
            </div>
          </form>
        </Panel>
      </div>
    </>
  );
}
