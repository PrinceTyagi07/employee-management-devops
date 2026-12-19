
"use client";

import { useEffect, useState } from "react";

import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import StatsCard from "@/components/dashboard/StatsCard";
import EmployeeTable from "@/components/dashboard/EmployeeTable";
import EmployeeForm from "@/components/employees/EmployeeForm";

import { Employee, EmployeeFormData } from "@/types/employee";
import { getEmployees, createEmployee, deleteEmployee } from "@/services/employeeService";

export default function Home() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");

  const fetchEmployees = () => getEmployees();

  useEffect(() => {
    let cancelled = false;

    getEmployees()
      .then((data) => {
        if (!cancelled) {
          setError("");
          setEmployees(data);
        }
      })
      .catch((err) => {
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

  const handleAddEmployee = async (data: EmployeeFormData) => {
    await createEmployee({
      ...data,
      salary: Number(data.salary),
    });

    setShowForm(false);
    try {
      const data = await fetchEmployees();
      setError("");
      setEmployees(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load employees");
    }
  };


const handleDeleteEmployee = async (id: string) => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this employee?"
  );

  if (!confirmed) return;

  try {
    await deleteEmployee(id);
    const data = await fetchEmployees();
    setEmployees(data);
  } catch (err) {
    setError(err instanceof Error ? err.message : "Delete failed");
  }
};

  const activeEmployees = employees.filter(
    (employee) => employee.status === "Active"
  ).length;

  const totalDepartments = new Set(
    employees.map((employee) => employee.department)
  ).size;

  const stats = [
    { title: "Total Employees", value: employees.length },
    { title: "Active Employees", value: activeEmployees },
    { title: "Inactive Employees", value: employees.length - activeEmployees },
    { title: "Departments", value: totalDepartments },
  ];

  return (
    <main className="min-h-screen bg-gray-100 text-gray-800">
      <div className="flex min-h-screen">
        <Sidebar />

        <section className="flex-1 p-6 md:p-10">
          <Header onAddEmployee={() => setShowForm(!showForm)} />

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <StatsCard
                key={stat.title}
                title={stat.title}
                value={stat.value}
              />
            ))}
          </div>

          {showForm && (
            <EmployeeForm
              onSubmit={handleAddEmployee}
              onCancel={() => setShowForm(false)}
            />
          )}

          {error && (
            <p className="mt-5 rounded-lg bg-red-100 p-4 text-red-700">
              {error}
            </p>
          )}

         <EmployeeTable
  employees={employees}
  loading={loading}
  onEdit={(employee) => {
    console.log("Edit employee:", employee);
  }}
  onDelete={handleDeleteEmployee}
/>
        </section>
      </div>
    </main>
  );
}
