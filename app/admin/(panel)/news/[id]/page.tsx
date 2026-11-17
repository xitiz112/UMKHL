import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { AdminPageHeader, Flash } from "@/components/admin/ui";
import { PostForm } from "../PostForm";

export const metadata = { title: "Edit post" };

export default async function EditPost({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const [post, categories] = await Promise.all([prisma.post.findUnique({ where: { id } }), prisma.category.findMany({ orderBy: { name: "asc" } })]);
  if (!post) notFound();
  return (
    <>
      <Link href="/admin/news" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-navy-900"><ArrowLeft className="size-4" /> All posts</Link>
      <AdminPageHeader title="Edit post" />
      <Flash {...sp} />
      <PostForm key={post.updatedAt.toISOString()} post={post} categories={categories} />
    </>
  );
}
