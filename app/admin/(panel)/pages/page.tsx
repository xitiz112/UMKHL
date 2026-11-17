import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { AdminPageHeader, EditLink, Flash, Table } from "@/components/admin/ui";

export const metadata = { title: "Pages" };

const WHERE: Record<string, string> = {
  about: "Home (Who we are) + Company Profile",
  vision: "Company Profile",
  mission: "Company Profile",
  project: "Project page overview",
  "privacy-policy": "/privacy-policy",
  terms: "/terms",
};

export default async function Pages({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams;
  const pages = await prisma.page.findMany({ orderBy: { title: "asc" } });
  return (
    <>
      <AdminPageHeader title="Pages" description="Editable text blocks used across the website." />
      <Flash {...sp} />
      <Table head={["Title", "Used on", "Updated", ""]} empty={!pages.length}>
        {pages.map((p) => (
          <tr key={p.id}>
            <td className="px-5 py-3.5"><Link href={`/admin/pages/${p.id}`} className="font-semibold text-navy-900 hover:text-brand">{p.title}</Link></td>
            <td className="px-5 py-3.5 text-muted">{WHERE[p.slug] ?? p.slug}</td>
            <td className="px-5 py-3.5 text-muted">{formatDate(p.updatedAt)}</td>
            <td className="px-5 py-3.5 text-right"><EditLink href={`/admin/pages/${p.id}`} /></td>
          </tr>
        ))}
      </Table>
    </>
  );
}
