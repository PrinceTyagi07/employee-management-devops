"use client";

import { useEffect, useMemo, useState } from "react";

import StatsCard from "@/components/dashboard/StatsCard";
import Sidebar from "@/components/layout/Sidebar";
import { getEmployees } from "@/services/employeeService";
import type { Employee } from "@/types/employee";

type SummaryPageMode = "departments" | "attendance";

interface EmployeeSummaryPageProps {
  mode: SummaryPageMode;
}

export default function EmployeeSummaryPage({
  mode,
}: EmployeeSummaryPageProps) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    getEmployees()
      .then((data) => {
        if (!cancelled) setEmployees(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Unable to load employees");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const activeEmployees = employees.filter(
    (employee) => employee.status === "Active",
  ).length;

  const departments = useMemo(() => {
    const summaries = new Map<
      string,
      { total: number; active: number; inactive: number }
    >();

    for (const employee of employees) {
      const summary = summaries.get(employee.department) ?? {
        total: 0,
        active: 0,
        inactive: 0,
      };
      summary.total += 1;
      summary[employee.status === "Active" ? "active" : "inactive"] += 1;
      summaries.set(employee.department, summary);
    }

    return Array.from(summaries, ([name, summary]) => ({ name, ...summary })).sort(
      (first, second) => first.name.localeCompare(second.name),
    );
  }, [employees]);

  const title = mode === "departments" ? "Departments" : "Attendance";

  return (
    <main className="min-h-screen bg-gray-100 text-gray-800">
      <div className="flex min-h-screen">
        <Sidebar />
        <section className="flex-1 p-6 md:p-10">
          <header className="mb-8">
            <h2 className="text-3xl font-bold">{title}</h2>
            <p className="mt-1 text-gray-500">
              {mode === "departments"
                ? "Department summaries are based on employee records."
                : "A summary of employee status, not daily check-in or check-out records."}
            </p>
          </header>

          {loading ? (
            <p role="status" className="mt-8">
              Loading employee summary...
            </p>
          ) : error ? (
            <p role="alert" className="mt-5 rounded-lg bg-red-100 p-4 text-red-700">
              {error}
            </p>
          ) : mode === "departments" ? (
            departments.length === 0 ? (
              <div className="rounded-xl bg-white p-6 shadow-sm">
                <p className="text-gray-500">
                  No departments yet. Add employees and assign their departments.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
                <table className="w-full text-left text-sm">
                  <thead className="border-b bg-gray-50">
                    <tr>
                      <th scope="col" className="p-4">Department</th>
                      <th scope="col" className="p-4">Employees</th>
                      <th scope="col" className="p-4">Active</th>
                      <th scope="col" className="p-4">Inactive</th>
                    </tr>
                  </thead>
                  <tbody>
                    {departments.map((department) => (
                      <tr key={department.name} className="border-b last:border-0">
                        <th scope="row" className="p-4 font-medium">
                          {department.name}
                        </th>
                        <td className="p-4">{department.total}</td>
                        <td className="p-4 text-green-700">{department.active}</td>
                        <td className="p-4 text-red-700">{department.inactive}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                <StatsCard title="Total Employees" value={employees.length} />
                <StatsCard title="Active Employee Status" value={activeEmployees} />
                <StatsCard
                  title="Inactive Employee Status"
                  value={employees.length - activeEmployees}
                />
              </div>
              <p className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-900">
                Daily attendance is not recorded by this application. These
                figures reflect employee status only.
              </p>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
