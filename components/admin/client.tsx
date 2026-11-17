"use client";

import { useFormStatus } from "react-dom";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function SubmitButton({ children = "Save changes", className, variant = "primary" }: { children?: React.ReactNode; className?: string; variant?: "primary" | "danger" | "outline" }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(
        "btn btn-sm disabled:opacity-60",
        variant === "primary" && "btn-primary",
        variant === "outline" && "btn-outline",
        variant === "danger" && "bg-energy text-white hover:bg-energy/90",
        className,
      )}
    >
      {pending && <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

/** A small form that asks for confirmation before running a destructive server action. */
export function ConfirmForm({ action, children, message = "Are you sure? This cannot be undone.", className }: { action: (fd: FormData) => void | Promise<void>; children: React.ReactNode; message?: string; className?: string }) {
  return (
    <form
      action={action}
      className={cn("inline", className)}
      onSubmit={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </form>
  );
}

export function DeleteButton({ label = "Delete" }: { label?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="font-semibold text-energy hover:underline disabled:opacity-50">
      {pending ? "…" : label}
    </button>
  );
}
