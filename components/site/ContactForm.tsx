"use client";

import { useActionState, useEffect, useRef } from "react";
import { CircleCheck, LoaderCircle, Lock, SendHorizontal } from "lucide-react";
import { submitContact, type ContactState } from "@/app/(site)/contact/actions";
import { cn } from "@/lib/utils";

const OFFICES = ["Kathmandu Head Office", "Taplejung Site Office"];

export function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(submitContact, null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
  }, [state]);

  const err = (k: string) => state?.errors?.[k];
  const val = (k: string) => (state?.ok ? "" : state?.values?.[k]);
  // Re-key fields on each response so React's post-action form reset restores what the user typed.
  const rk = (k: string) => `${k}-${state?.message ?? ""}-${state?.values?.[k] ?? ""}`;
  const describe = (k: string) => (err(k) ? `${k}-error` : undefined);

  return (
    <form ref={formRef} action={action} noValidate className="grid gap-x-5 gap-y-6 text-left sm:grid-cols-2">
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>
          Leave this field empty
          <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <Field key={rk("name")} label="Full name" name="name" error={err("name")} defaultValue={val("name")} required autoComplete="name" placeholder="Er. Rajesh Adhikari" />
      <Field key={rk("email")} label="Email address" name="email" type="email" error={err("email")} defaultValue={val("email")} required autoComplete="email" placeholder="name@company.com" />
      <Field key={rk("phone")} label="Phone number" name="phone" type="tel" error={err("phone")} defaultValue={val("phone")} autoComplete="tel" placeholder="+977 98XXXXXXXX" />

      <div>
        <Label htmlFor="office" required>Which office are you contacting?</Label>
        <select
          key={rk("office")}
          id="office"
          name="office"
          required
          defaultValue={val("office") ?? ""}
          aria-invalid={!!err("office")}
          aria-describedby={describe("office")}
          className={cn("input contact-input !text-base", err("office") && "border-energy")}
        >
          <option value="" disabled>Select an office</option>
          {OFFICES.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
        <FieldError name="office" error={err("office")} />
      </div>

      <div className="sm:col-span-2">
        <Label htmlFor="message" required>Message</Label>
        <textarea
          key={rk("message")}
          defaultValue={val("message")}
          id="message"
          name="message"
          rows={5}
          required
          aria-invalid={!!err("message")}
          aria-describedby={describe("message")}
          className={cn("input contact-input !text-base", err("message") && "border-energy")}
          placeholder="How can we help you? Write your message here..."
        />
        <FieldError name="message" error={err("message")} />
      </div>

      <div className="flex flex-col-reverse gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="flex items-center gap-1.5 text-sm text-muted">
            <Lock className="size-3.5 text-emerald-600" aria-hidden="true" />
            Your information is kept secure and confidential.
          </p>
          <p role="status" aria-live="polite" className={cn("mt-1 text-sm empty:hidden", state?.ok ? "text-emerald-700" : "text-energy")}>
            {state?.ok && <CircleCheck className="mr-1.5 inline size-4 align-[-3px]" aria-hidden="true" />}
            {state?.message}
          </p>
        </div>
        <button type="submit" disabled={pending} className="btn btn-primary shrink-0 !rounded-[10px] !px-8 !py-4 !text-base disabled:opacity-60">
          {pending ? "Sending…" : "Send message"}
          {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <SendHorizontal className="size-4" aria-hidden="true" />}
        </button>
      </div>
    </form>
  );
}

function Label({ htmlFor, required, optional, children }: { htmlFor: string; required?: boolean; optional?: boolean; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block text-base font-semibold text-navy-900">
      {children}
      {required && <span className="ml-0.5 text-energy" aria-hidden="true">*</span>}
      {optional && <span className="ml-1 font-normal text-muted">(optional)</span>}
    </label>
  );
}

function FieldError({ name, error }: { name: string; error?: string }) {
  return error ? <p id={`${name}-error`} className="mt-1.5 text-sm text-energy">{error}</p> : null;
}

function Field({ label, name, error, type = "text", required, autoComplete, defaultValue, placeholder }: { label: string; name: string; error?: string; type?: string; required?: boolean; autoComplete?: string; defaultValue?: string; placeholder?: string }) {
  return (
    <div>
      <Label htmlFor={name} required={required} optional={!required}>{label}</Label>
      <input id={name} name={name} type={type} required={required} autoComplete={autoComplete} defaultValue={defaultValue} placeholder={placeholder} aria-invalid={!!error} aria-describedby={error ? `${name}-error` : undefined} className={cn("input contact-input !text-base", error && "border-energy")} />
      <FieldError name={name} error={error} />
    </div>
  );
}
