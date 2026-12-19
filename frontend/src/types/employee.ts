
export interface Employee {
  _id: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  salary: number;
  status: "Active" | "Inactive";
}

export interface EmployeeFormData {
  name: string;
  email: string;
  department: string;
  designation: string;
  salary: string;
  status: "Active" | "Inactive";
}
