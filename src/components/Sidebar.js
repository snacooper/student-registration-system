"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logout } from "@/app/login/actions";

const NAV = {
  student: [
    ["/student", "Overview"],
    ["/student/profile", "My information"],
    ["/student/registrations", "My registrations"],
  ],
  officer: [
    ["/officer", "Overview"],
    ["/officer/registrations", "Registrations"],
  ],
  admin: [
    ["/admin", "Overview"],
    ["/officer/registrations", "Registrations"],
    ["/admin/students", "Students"],
    ["/admin/programs", "Programs"],
    ["/admin/levels", "Study levels"],
    ["/admin/years", "Academic years"],
    ["/admin/groups", "Study groups"],
  ],
};

export default function Sidebar({ role, email }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const roots = ["/student", "/officer", "/admin"];
  const isActive = (href) =>
    pathname === href || (!roots.includes(href) && pathname.startsWith(`${href}/`));

  return (
    <header className="bg-brand-900 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col">
      <div className="flex items-center justify-between px-5 py-4">
        <span className="text-lg font-semibold">Student registration</span>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="menu"
          className="rounded-md border border-white/30 px-3 py-1.5 text-sm lg:hidden"
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
      <div id="menu" className={`${open ? "flex" : "hidden"} flex-col gap-6 px-3 pb-4 lg:flex lg:flex-1 lg:overflow-y-auto`}>
        <nav aria-label="Main" className="flex-1 space-y-1">
          {NAV[role].map(([href, label]) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              aria-current={isActive(href) ? "page" : undefined}
              className={`block rounded-md px-3 py-2 text-sm ${
                isActive(href) ? "bg-white font-semibold text-brand-900" : "text-white/85 hover:bg-white/10"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-white/20 px-2 pt-4 text-sm">
          <p className="truncate">{email}</p>
          <p className="text-white/70">
            {{ student: "Student", officer: "Registration officer", admin: "Administrator" }[role]}
          </p>
          <form action={logout}>
            <button className="mt-3 rounded-md border border-white/30 px-3 py-1.5 hover:bg-white/10">Sign out</button>
          </form>
        </div>
      </div>
    </header>
  );
}
