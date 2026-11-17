"use client";

import { useRef, useState } from "react";
import { marked } from "marked";
import { Bold, Heading2, Italic, Link2, List, ListOrdered, Quote } from "lucide-react";
import { cn } from "@/lib/utils";

/** Lightweight Markdown editor with a toolbar and live preview. Output is sanitised server-side on render. */
export function MarkdownEditor({ name, label, defaultValue = "", rows = 16, hint }: { name: string; label: string; defaultValue?: string; rows?: number; hint?: string }) {
  const [value, setValue] = useState(defaultValue);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const ref = useRef<HTMLTextAreaElement>(null);

  const wrap = (before: string, after = before, placeholder = "text") => {
    const ta = ref.current;
    if (!ta) return;
    const { selectionStart: s, selectionEnd: e } = ta;
    const sel = value.slice(s, e) || placeholder;
    const next = value.slice(0, s) + before + sel + after + value.slice(e);
    setValue(next);
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(s + before.length, s + before.length + sel.length);
    });
  };
  const prefix = (p: string) => {
    const ta = ref.current;
    if (!ta) return;
    const s = ta.selectionStart;
    const lineStart = value.lastIndexOf("\n", s - 1) + 1;
    setValue(value.slice(0, lineStart) + p + value.slice(lineStart));
    requestAnimationFrame(() => ta.focus());
  };

  const tools = [
    { label: "Heading", Icon: Heading2, run: () => prefix("## ") },
    { label: "Bold", Icon: Bold, run: () => wrap("**") },
    { label: "Italic", Icon: Italic, run: () => wrap("_") },
    { label: "Link", Icon: Link2, run: () => wrap("[", "](https://)", "link text") },
    { label: "Bulleted list", Icon: List, run: () => prefix("- ") },
    { label: "Numbered list", Icon: ListOrdered, run: () => prefix("1. ") },
    { label: "Quote", Icon: Quote, run: () => prefix("> ") },
  ];

  return (
    <div>
      <label htmlFor={name} className="field-label">{label}</label>
      <div className="overflow-hidden rounded-[10px] border border-line focus-within:border-brand focus-within:ring-3 focus-within:ring-brand/15">
        <div className="flex items-center justify-between gap-2 border-b border-line bg-surface px-2 py-1.5">
          <div className="flex gap-0.5">
            {tools.map(({ label, Icon, run }) => (
              <button key={label} type="button" onClick={run} disabled={tab === "preview"} title={label} aria-label={label} className="grid size-8 place-items-center rounded-md text-navy-900/70 hover:bg-white hover:text-navy-900 disabled:opacity-30">
                <Icon className="size-4" />
              </button>
            ))}
          </div>
          <div className="flex rounded-md bg-white p-0.5 text-xs font-semibold">
            {(["write", "preview"] as const).map((t) => (
              <button key={t} type="button" onClick={() => setTab(t)} className={cn("rounded px-3 py-1 capitalize", tab === t ? "bg-navy-900 text-white" : "text-muted")}>
                {t}
              </button>
            ))}
          </div>
        </div>
        <textarea ref={ref} id={name} name={name} rows={rows} value={value} onChange={(e) => setValue(e.target.value)} className={cn("block w-full resize-y bg-white p-4 font-mono text-sm leading-relaxed outline-none", tab === "preview" && "hidden")} />
        {tab === "preview" && (
          <div className="prose prose-slate max-w-none bg-white p-5 prose-headings:font-display" style={{ minHeight: `${rows * 1.6}rem` }} dangerouslySetInnerHTML={{ __html: marked.parse(value || "_Nothing to preview_", { async: false }) as string }} />
        )}
      </div>
      <p className="mt-1.5 text-xs text-muted">{hint ?? "Formatting uses Markdown: ## Heading, **bold**, _italic_, [link](https://…), - list."}</p>
    </div>
  );
}
