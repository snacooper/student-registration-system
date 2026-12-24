"use client";

import { Alert, buttonClass } from "@/components/ui";

export default function Error({ retry }) {
  return (
    <div className="space-y-4">
      <Alert type="error">This page could not be loaded. Check that MySQL is running, then try again.</Alert>
      <button type="button" onClick={() => retry()} className={buttonClass}>Try again</button>
    </div>
  );
}
