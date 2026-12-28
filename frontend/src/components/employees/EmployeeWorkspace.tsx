"use client";

import { useCallback, useEffect, useState } from "react";

import EmployeeTable from "@/components/dashboard/EmployeeTable";
import StatsCard from "@/components/dashboard/StatsCard";
import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";
import EmployeeForm from "@/components/employees/EmployeeForm";
import {
  createEmployee,
  deleteEmployee,
  getEmployees,
  updateEmployee,
} from "@/services/employeeService";
import type { Employee, EmployeeFormData } from "@/types/employee";

interface EmployeeWorkspaceProps {
  showStats?: boolean;
  title: string;
}

export default function EmployeeWorkspace({
  showStats = false,
  title,
}: EmployeeWorkspaceProps) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [error, setError] = useState("");

  const refreshEmployees = useCallback(async () => {
    try {
      setEmployees(await getEmployees());
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load employees");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    getEmployees()
      .then((data) => {
        if (!cancelled) {
          setEmployees(data);
          setError("");
        }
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

  const handleSaveEmployee = async (data: EmployeeFormData) => {
    const employeeData = {
      ...data,
      salary: Number(data.salary),
    };

    if (editingEmployee) {
      await updateEmployee(editingEmployee._id, employeeData);
    } else {
      await createEmployee(employeeData);
    }

    setShowForm(false);
    setEditingEmployee(null);
    setLoading(true);
    await refreshEmployees();
  };

  const handleDeleteEmployee = async (id: string) => {
    const employee = employees.find((item) => item._id === id);
    const confirmed = window.confirm(
      `Are you sure you want to delete ${employee?.name ?? "this employee"}?`,
    );

    if (!confirmed) return;

    try {
      await deleteEmployee(id);
      setLoading(true);
      await refreshEmployees();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const activeEmployees = employees.filter(
    (employee) => employee.status === "Active",
  ).length;

  const stats = [
    { title: "Total Employees", value: employees.length },
    { title: "Active Employees", value: activeEmployees },
    { title: "Inactive Employees", value: employees.length - activeEmployees },
    {
      title: "Departments",
      value: new Set(employees.map((employee) => employee.department)).size,
    },
  ];

  const openCreateForm = () => {
    setEditingEmployee(null);
    setShowForm(true);
  };

  const openEditForm = (employee: Employee) => {
    setEditingEmployee(employee);
    setShowForm(true);
  };

  return (
    <main className="min-h-screen bg-gray-100 text-gray-800">
      <div className="flex min-h-screen">
        <Sidebar />

        <section className="flex-1 p-6 md:p-10">
          <Header title={title} onAddEmployee={openCreateForm} />

          {showStats && (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => (
                <StatsCard
                  key={stat.title}
                  title={stat.title}
                  value={stat.value}
                />
              ))}
            </div>
          )}

          {showForm && (
            <EmployeeForm
              key={editingEmployee?._id ?? "new"}
              employee={editingEmployee ?? undefined}
              onSubmit={handleSaveEmployee}
              onCancel={() => {
                setShowForm(false);
                setEditingEmployee(null);
              }}
            />
          )}

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-center justify-between gap-4 rounded-lg bg-red-100 p-4 text-red-700"
            >
              <p>{error}</p>
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  void refreshEmployees();
                }}
                className="shrink-0 font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          <EmployeeTable
            employees={employees}
            loading={loading}
            onEdit={openEditForm}
            onDelete={(id) => void handleDeleteEmployee(id)}
          />
        </section>
      </div>
    </main>
  );
}
