"use client";

import { useActionState } from "react";
import { login } from "./actions";

const input =
  "mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-2 focus:outline-brand-700";

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="space-y-4">
      <label className="block text-sm font-medium">
        Email
        <input className={input} type="email" name="email" autoComplete="username" required maxLength={150} />
      </label>
      <label className="block text-sm font-medium">
        Password
        <input className={input} type="password" name="password" autoComplete="current-password" required maxLength={200} />
      </label>
      {state?.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
      <button disabled={pending} className="w-full rounded-md bg-brand-700 px-4 py-2 font-medium text-white hover:bg-brand-900 disabled:opacity-60">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
