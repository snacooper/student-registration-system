"use client";

import { buttonClass } from "./ui";

export default function PrintButton() {
  return <button type="button" onClick={() => window.print()} className={`${buttonClass} print:hidden`}>Print or save as PDF</button>;
}
