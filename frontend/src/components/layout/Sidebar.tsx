
import Link from "next/link";

export default function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 bg-slate-900 p-6 text-white md:block">
      <h1 className="mb-10 text-2xl font-bold">EMS Portal</h1>

      <nav className="space-y-3">
        <Link
          href="/"
          className="block rounded-lg bg-blue-600 p-3"
        >
          Dashboard
        </Link>

        <Link
          href="/employees"
          className="block rounded-lg p-3 hover:bg-slate-800"
        >
          Employees
        </Link>

        <Link
          href="/departments"
          className="block rounded-lg p-3 hover:bg-slate-800"
        >
          Departments
        </Link>

        <Link
          href="/attendance"
          className="block rounded-lg p-3 hover:bg-slate-800"
        >
          Attendance
        </Link>

        <Link
          href="/settings"
          className="block rounded-lg p-3 hover:bg-slate-800"
        >
          Settings
        </Link>
      </nav>
    </aside>
  );
}
