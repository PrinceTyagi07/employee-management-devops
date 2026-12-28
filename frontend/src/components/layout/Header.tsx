
interface HeaderProps {
  onAddEmployee: () => void;
  title: string;
}

export default function Header({ onAddEmployee, title }: HeaderProps) {
  return (
    <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 className="text-3xl font-bold">{title}</h2>
        <p className="mt-1 text-gray-500">
          Employee Management System
        </p>
      </div>

      <div className="flex items-center gap-4">
        <span className="rounded-lg bg-white px-4 py-2 shadow-sm">
          Admin
        </span>

        <button
          onClick={onAddEmployee}
          className="rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
        >
          + Add Employee
        </button>
      </div>
    </header>
  );
}
