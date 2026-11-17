import Link from "next/link";
import type { Category, Post } from "@prisma/client";
import { Checkbox, FileInput, Input, Panel, Select, Textarea } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/client";
import { MarkdownEditor } from "@/components/admin/MarkdownEditor";
import { savePost } from "./actions";

function toLocalInput(d: Date | null | undefined) {
  if (!d) return "";
  const off = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - off).toISOString().slice(0, 16);
}

export function PostForm({ post, categories }: { post?: Post | null; categories: Category[] }) {
  return (
    <form action={savePost} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      {post && <input type="hidden" name="id" value={post.id} />}
      <div className="space-y-6">
        <Panel>
          <div className="space-y-5">
            <Input label="Title" name="title" defaultValue={post?.title} required maxLength={200} />
            <Textarea label="Excerpt" name="excerpt" defaultValue={post?.excerpt} rows={2} maxLength={300} hint="Short summary shown on news cards (max 300 characters)." className="[&_textarea]:min-h-0" />
            <MarkdownEditor name="content" label="Content" defaultValue={post?.content} />
          </div>
        </Panel>
        <Panel title="SEO" description="Optional. Defaults to the title and excerpt.">
          <div className="grid gap-5 md:grid-cols-2">
            <Input label="SEO title" name="seoTitle" defaultValue={post?.seoTitle ?? ""} maxLength={70} />
            <Input label="URL slug" name="slug" defaultValue={post?.slug} hint="Leave blank to generate from title." />
            <Textarea label="Meta description" name="seoDescription" defaultValue={post?.seoDescription ?? ""} rows={2} maxLength={160} className="md:col-span-2 [&_textarea]:min-h-0" />
          </div>
        </Panel>
      </div>
      <div className="space-y-6">
        <Panel title="Publish">
          <div className="space-y-5">
            <Select
              label="Status"
              name="status"
              defaultValue={post?.status ?? "DRAFT"}
              options={[
                { value: "DRAFT", label: "Draft (hidden)" },
                { value: "PUBLISHED", label: "Published" },
                { value: "SCHEDULED", label: "Scheduled" },
              ]}
            />
            <Input label="Publish date" name="publishedAt" type="datetime-local" defaultValue={toLocalInput(post?.publishedAt)} hint="Required for scheduled posts. Defaults to now when publishing." />
            <Select label="Category" name="categoryId" defaultValue={post?.categoryId ?? ""} options={[{ value: "", label: "Uncategorised" }, ...categories.map((c) => ({ value: c.id, label: c.name }))]} />
            <div className="flex items-center gap-3 pt-1">
              <SubmitButton>{post ? "Save changes" : "Create post"}</SubmitButton>
              {post && post.status !== "DRAFT" && (
                <Link href={`/news/${post.slug}`} target="_blank" className="text-sm font-semibold text-brand hover:underline">View</Link>
              )}
            </div>
          </div>
        </Panel>
        <Panel title="Cover image">
          <div className="space-y-4">
            <FileInput label="Upload image" name="cover" accept="image/jpeg,image/png,image/webp,image/avif" current={post?.coverUrl} hint="JPG, PNG or WebP · max 8 MB · 16:10 works best." />
            {post?.coverUrl && <Checkbox label="Remove current cover" name="removeCover" />}
          </div>
        </Panel>
      </div>
    </form>
  );
}
