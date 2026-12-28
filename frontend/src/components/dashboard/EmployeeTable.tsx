
import { Employee } from "@/types/employee";
import EmployeeActions from "@/components/employees/EmployeeActions";

interface EmployeeTableProps {
  employees: Employee[];
  loading: boolean;
  onEdit: (employee: Employee) => void;
  onDelete: (id: string) => void;
}

export default function EmployeeTable({
  employees,
  loading,
  onEdit,
  onDelete,
}: EmployeeTableProps) {
  if (loading) {
    return <p className="mt-8">Loading employees...</p>;
  }

  return (
    <div className="mt-8 rounded-xl bg-white p-6 shadow-sm">
      <h3 className="mb-5 text-xl font-bold">Employees</h3>

      {employees.length === 0 ? (
        <p className="text-gray-500">No employees found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-gray-50">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Department</th>
                <th className="p-4">Designation</th>
                <th className="p-4">Salary</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {employees.map((employee) => (
                <tr key={employee._id} className="border-b ">
                  <td className="p-4 font-medium">{employee.name}</td>
                  <td className="p-4">{employee.email}</td>
                  <td className="p-4">{employee.department}</td>
                  <td className="p-4">{employee.designation}</td>
                  <td className="p-4">₹{employee.salary}</td>
                  <td className={`p-4 ${employee.status === 'Active' ? 'text-green-500' : 'text-red-500'}`}>
                    {employee.status}
                  </td>
                  <td className="p-4">
                    <EmployeeActions
                      onEdit={() => onEdit(employee)}
                      onDelete={() => onDelete(employee._id)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
