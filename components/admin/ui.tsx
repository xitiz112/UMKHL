import Link from "next/link";
import { CircleCheck, CircleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export function AdminPageHeader({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold md:text-[1.75rem]">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Flash({ saved, error }: { saved?: string; error?: string }) {
  if (!saved && !error) return null;
  return (
    <div role="status" className={cn("mb-6 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium", error ? "bg-energy/10 text-energy" : "bg-emerald-50 text-emerald-700")}>
      {error ? <CircleAlert className="size-4 shrink-0" /> : <CircleCheck className="size-4 shrink-0" />}
      {error || saved}
    </div>
  );
}

export function Panel({ title, description, children, className }: { title?: string; description?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("card p-6 md:p-7", className)}>
      {title && <h2 className="text-base font-semibold">{title}</h2>}
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      <div className={cn(title && "mt-5")}>{children}</div>
    </section>
  );
}

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & { label: string; name: string; hint?: string };
export function Input({ label, name, hint, className, ...rest }: InputProps) {
  return (
    <div className={className}>
      <label htmlFor={name} className="field-label">{label}</label>
      <input id={name} name={name} className="input" {...rest} />
      {hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; name: string; hint?: string };
export function Textarea({ label, name, hint, className, ...rest }: TextareaProps) {
  return (
    <div className={className}>
      <label htmlFor={name} className="field-label">{label}</label>
      <textarea id={name} name={name} className="input" {...rest} />
      {hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; name: string; options: { value: string; label: string }[] };
export function Select({ label, name, options, className, ...rest }: SelectProps) {
  return (
    <div className={className}>
      <label htmlFor={name} className="field-label">{label}</label>
      <select id={name} name={name} className="input" {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

export function Checkbox({ label, name, defaultChecked }: { label: string; name: string; defaultChecked?: boolean }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-navy-900">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="size-4 rounded border-line accent-brand" />
      {label}
    </label>
  );
}

export function FileInput({ label, name, accept, hint, current }: { label: string; name: string; accept: string; hint?: string; current?: string | null }) {
  return (
    <div>
      <label htmlFor={name} className="field-label">{label}</label>
      {current && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={current} alt="" className="mb-3 h-24 w-auto rounded-lg border border-line object-cover" />
      )}
      <input id={name} name={name} type="file" accept={accept} className="block w-full text-sm text-muted file:mr-4 file:rounded-full file:border-0 file:bg-surface file:px-4 file:py-2 file:text-sm file:font-semibold file:text-navy-900 hover:file:bg-line" />
      {hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function Table({ head, children, empty }: { head: string[]; children: React.ReactNode; empty?: boolean }) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-line bg-surface text-xs uppercase tracking-wider text-muted">
          <tr>
            {head.map((h, i) => (
              <th key={i} scope="col" className={cn("px-5 py-3 font-semibold", i === head.length - 1 && "text-right")}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {empty ? (
            <tr>
              <td colSpan={head.length} className="px-5 py-12 text-center text-muted">Nothing here yet.</td>
            </tr>
          ) : (
            children
          )}
        </tbody>
      </table>
    </div>
  );
}

export function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "green" | "blue" | "red" | "amber" }) {
  const tones = {
    neutral: "bg-surface text-muted",
    green: "bg-emerald-50 text-emerald-700",
    blue: "bg-brand-50 text-brand",
    red: "bg-energy/10 text-energy",
    amber: "bg-amber-50 text-amber-700",
  };
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold", tones[tone])}>{children}</span>;
}

export function EditLink({ href }: { href: string }) {
  return <Link href={href} className="font-semibold text-brand hover:underline">Edit</Link>;
}
