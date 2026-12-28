
import { Employee } from "@/types/employee";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export const getEmployees = async (): Promise<Employee[]> => {
  const response = await fetch(`${API_URL}/api/employees`);

  if (!response.ok) {
    throw new Error("Failed to fetch employees");
  }

  const result = await response.json();
  return result.data || [];
};

export const createEmployee = async (employee: {
  name: string;
  email: string;
  department: string;
  designation: string;
  salary: number;
  status: string;
}): Promise<Employee> => {
  const response = await fetch(`${API_URL}/api/employees`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(employee),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to create employee");
  }

  return result.data;
};

export const updateEmployee = async (
  id: string,
  employee: {
    name: string;
    email: string;
    department: string;
    designation: string;
    salary: number;
    status: string;
  },
): Promise<Employee> => {
  const response = await fetch(`${API_URL}/api/employees/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(employee),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to update employee");
  }

  return result.data;
};

export const deleteEmployee = async (id: string): Promise<void> => {
  const response = await fetch(`${API_URL}/api/employees/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    const result = await response.json();
    throw new Error(result.message || "Failed to delete employee");
  }
};
