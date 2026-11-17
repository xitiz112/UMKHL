"use client";

import { useActionState } from "react";
import { LoaderCircle } from "lucide-react";
import { login, type LoginState } from "../actions";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, null);
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="next" value={next ?? ""} />
      <div>
        <label htmlFor="email" className="field-label">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required className="input" defaultValue={state?.email} key={state?.email ?? "email"} />
      </div>
      <div>
        <label htmlFor="password" className="field-label">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="input" />
      </div>
      {state?.error && <p role="alert" className="rounded-lg bg-energy/10 px-3 py-2 text-sm text-energy">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn btn-navy w-full disabled:opacity-60">
        {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />} Sign in
      </button>
    </form>
  );
}
