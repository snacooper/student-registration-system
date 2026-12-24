"use client";

import { useRef, useState, useTransition } from "react";
import { notify } from "./Toaster";
import { Alert, buttonClass } from "./ui";

const input = "mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2";
const secondary = "rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm hover:bg-slate-50";

// A button that opens a dialog. action(formData) is a Server Action returning { ok, message }
export default function FormDialog({ trigger, title, submit = "Save", primary, danger, fields = [], values = {}, action, children }) {
  const dialog = useRef(null);
  const form = useRef(null);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function open() {
    form.current.reset();
    setError("");
    dialog.current.showModal();
  }

  function send(event) {
    event.preventDefault(); // keeps what was typed if the server refuses it
    const data = new FormData(event.currentTarget);
    startTransition(async () => {
      try {
        const result = await action(data);
        if (!result) return; // redirected, for example after losing access
        if (!result.ok) return setError(result.message);
        dialog.current?.close();
        notify(result.message);
      } catch {
        setError("The request failed. Check your connection and try again.");
      }
    });
  }

  return (
    <>
      <button type="button" onClick={open} className={primary ? buttonClass : `${secondary} ${danger ? "text-red-700" : ""}`}>
        {trigger}
      </button>
      <dialog ref={dialog} aria-label={title} className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-lg p-0 text-left backdrop:bg-black/40">
        <form ref={form} onSubmit={send} className="space-y-4 p-5">
          <h2 className="text-lg font-semibold text-brand-900">{title}</h2>
          {children}
          {fields.map((f) => (
            <label key={f.name} className="block text-sm font-medium">
              {f.label}
              {f.optional && <span className="font-normal text-slate-500"> (optional)</span>}
              {f.type === "select" ? (
                <select key={values[f.name]} name={f.name} defaultValue={values[f.name] ?? ""} required={!f.optional} className={input}>
                  <option value="" disabled={!f.optional}>{f.optional ? "None" : "Choose…"}</option>
                  {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              ) : (
                <input
                  name={f.name}
                  type={f.type ?? "text"}
                  defaultValue={values[f.name] ?? ""}
                  required={!f.optional}
                  maxLength={f.max}
                  min={f.type === "number" ? 1 : undefined}
                  autoComplete={f.type === "password" ? "new-password" : "off"}
                  className={input}
                />
              )}
            </label>
          ))}
          {error && <Alert type="error">{error}</Alert>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => dialog.current.close()} className={secondary}>Cancel</button>
            <button disabled={pending} className={buttonClass}>{pending ? "Working…" : submit}</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
