import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { AdminPageHeader, Badge, EditLink, Flash, Table } from "@/components/admin/ui";
import { ConfirmForm, DeleteButton } from "@/components/admin/client";
import { deletePost } from "./actions";

export const metadata = { title: "News & Notices" };

export default async function AdminNews({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams;
  const posts = await prisma.post.findMany({ orderBy: [{ updatedAt: "desc" }], include: { category: true } });
  const now = new Date();
  return (
    <>
      <AdminPageHeader title="News & Notices" description="Create, schedule and publish posts." action={<Link href="/admin/news/new" className="btn btn-primary btn-sm"><Plus className="size-4" /> New post</Link>} />
      <Flash {...sp} />
      <Table head={["Title", "Category", "Status", "Date", ""]} empty={!posts.length}>
        {posts.map((p) => {
          const live = p.status !== "DRAFT" && p.publishedAt && p.publishedAt <= now;
          return (
            <tr key={p.id} className="hover:bg-surface/60">
              <td className="max-w-sm px-5 py-3.5">
                <Link href={`/admin/news/${p.id}`} className="font-semibold text-navy-900 hover:text-brand">{p.title}</Link>
              </td>
              <td className="px-5 py-3.5 text-muted">{p.category?.name ?? "—"}</td>
              <td className="px-5 py-3.5">
                {p.status === "DRAFT" ? <Badge>Draft</Badge> : live ? <Badge tone="green">Live</Badge> : <Badge tone="amber">Scheduled</Badge>}
              </td>
              <td className="px-5 py-3.5 text-muted">{formatDate(p.publishedAt ?? p.updatedAt)}</td>
              <td className="space-x-4 whitespace-nowrap px-5 py-3.5 text-right">
                <EditLink href={`/admin/news/${p.id}`} />
                <ConfirmForm action={deletePost} message={`Delete "${p.title}"?`}>
                  <input type="hidden" name="id" value={p.id} />
                  <DeleteButton />
                </ConfirmForm>
              </td>
            </tr>
          );
        })}
      </Table>
    </>
  );
}
