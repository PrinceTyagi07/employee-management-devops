
"use client";

import { useState } from "react";
import { EmployeeFormData } from "@/types/employee";

interface EmployeeFormProps {
  onSubmit: (data: EmployeeFormData) => Promise<void>;
  onCancel: () => void;
}

export default function EmployeeForm({
  onSubmit,
  onCancel,
}: EmployeeFormProps) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState<EmployeeFormData>({
    name: "",
    email: "",
    department: "",
    designation: "",
    salary: "",
    status: "Active",
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      await onSubmit(form);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const fields = [
    { key: "name", label: "Full Name", type: "text" },
    { key: "email", label: "Email", type: "email" },
    { key: "department", label: "Department", type: "text" },
    { key: "designation", label: "Designation", type: "text" },
    { key: "salary", label: "Salary", type: "number" },
  ] as const;

  return (
    <form onSubmit={handleSubmit} className="mt-8 rounded-xl bg-white p-6 shadow-sm">
      <h3 className="mb-5 text-xl font-bold">Add New Employee</h3>

      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((field) => (
          <input
            key={field.key}
            required
            type={field.type}
            min={field.type === "number" ? "0" : undefined}
            placeholder={field.label}
            value={form[field.key]}
            onChange={(e) =>
              setForm({ ...form, [field.key]: e.target.value })
            }
            className="rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500"
          />
        ))}

        <select
          value={form.status}
          onChange={(e) =>
            setForm({
              ...form,
              status: e.target.value as "Active" | "Inactive",
            })
          }
          className="rounded-lg border border-gray-300 p-3"
        >
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {error && <p className="mt-4 text-red-600">{error}</p>}

      <div className="mt-5 flex gap-3">
        <button
          disabled={saving}
          className="rounded-lg bg-green-600 px-5 py-3 text-white disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Employee"}
        </button>

        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg bg-gray-200 px-5 py-3"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
