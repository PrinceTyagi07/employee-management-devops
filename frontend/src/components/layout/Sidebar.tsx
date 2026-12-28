
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Sidebar() {
  const pathname = usePathname();
  const links = [
    { href: "/", label: "Dashboard" },
    { href: "/employees", label: "Employees" },
    { href: "/departments", label: "Departments" },
    { href: "/attendance", label: "Attendance" },
  ];

  return (
    <aside className="hidden w-64 shrink-0 bg-slate-900 p-6 text-white md:block">
      <h1 className="mb-10 text-2xl font-bold">EMS Portal</h1>

      <nav className="space-y-3">
        {links.map((link) => {
          const active = pathname === link.href;

          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`block rounded-lg p-3 ${
                active ? "bg-blue-600" : "hover:bg-slate-800"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
