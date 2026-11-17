import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { AdminPageHeader, Flash } from "@/components/admin/ui";
import { PostForm } from "../PostForm";

export const metadata = { title: "New post" };

export default async function NewPost({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams;
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });
  return (
    <>
      <Link href="/admin/news" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-navy-900"><ArrowLeft className="size-4" /> All posts</Link>
      <AdminPageHeader title="New post" />
      <Flash {...sp} />
      <PostForm categories={categories} />
    </>
  );
}
