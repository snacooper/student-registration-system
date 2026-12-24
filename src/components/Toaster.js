"use client";

import { useEffect, useState } from "react";

export const notify = (message) => window.dispatchEvent(new CustomEvent("notify", { detail: message }));

export default function Toaster() {
  const [message, setMessage] = useState("");
  useEffect(() => {
    let timer;
    const show = (event) => {
      clearTimeout(timer);
      setMessage(event.detail);
      timer = setTimeout(() => setMessage(""), 4000);
    };
    window.addEventListener("notify", show);
    return () => {
      window.removeEventListener("notify", show);
      clearTimeout(timer);
    };
  }, []);
  return (
    <div role="status" className="fixed bottom-4 right-4 z-50">
      {message && <p className="rounded-md border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 shadow">{message}</p>}
    </div>
  );
}
