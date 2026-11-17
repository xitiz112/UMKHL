import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { audit, requireUser } from "@/lib/auth";
import { done, fail, str } from "@/lib/admin";
import { AdminPageHeader, Flash, Input, Panel } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/client";

export const metadata = { title: "My account" };

async function changePassword(fd: FormData) {
  "use server";
  const user = await requireUser();
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  if (!(await bcrypt.compare(current, user.passwordHash))) fail("/admin/account", "Current password is incorrect.");
  if (next.length < 10) fail("/admin/account", "New password must be at least 10 characters.");
  if (next !== String(fd.get("confirm") ?? "")) fail("/admin/account", "New passwords don't match.");
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(next, 12) } });
  await audit(user.id, "changed password", "User", user.id);
  done("/admin/account", "Password updated");
}

async function updateProfile(fd: FormData) {
  "use server";
  const user = await requireUser();
  const name = str(fd, "name");
  if (!name) fail("/admin/account", "Name is required.");
  await prisma.user.update({ where: { id: user.id }, data: { name } });
  done("/admin/account", "Profile updated");
}

export default async function Account({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  return (
    <>
      <AdminPageHeader title="My account" description={user.email} />
      <Flash {...sp} />
      <div className="grid max-w-3xl gap-6 md:grid-cols-2">
        <Panel title="Profile">
          <form action={updateProfile} className="space-y-4">
            <Input label="Name" name="name" defaultValue={user.name} required />
            <SubmitButton />
          </form>
        </Panel>
        <Panel title="Change password">
          <form action={changePassword} className="space-y-4">
            <Input label="Current password" name="current" type="password" autoComplete="current-password" required />
            <Input label="New password" name="next" type="password" autoComplete="new-password" minLength={10} required />
            <Input label="Confirm new password" name="confirm" type="password" autoComplete="new-password" required />
            <SubmitButton>Update password</SubmitButton>
          </form>
        </Panel>
      </div>
    </>
  );
}
