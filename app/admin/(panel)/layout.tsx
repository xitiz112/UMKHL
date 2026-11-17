import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Sidebar } from "@/components/admin/Sidebar";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin | UMKHL" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const unread = await prisma.contactMessage.count({ where: { isRead: false, isArchived: false } });
  return (
    <div className="min-h-dvh bg-surface">
      <Sidebar user={{ name: user.name, email: user.email, role: user.role }} unread={unread} />
      <div className="lg:pl-64">
        <main className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-10">{children}</main>
      </div>
    </div>
  );
}
