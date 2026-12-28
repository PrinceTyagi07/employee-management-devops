
interface EmployeeActionsProps {
  onEdit: () => void;
  onDelete: () => void;
}

export default function EmployeeActions({
  onEdit,
  onDelete,
}: EmployeeActionsProps) {
  return (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={onEdit}
        className="rounded-md bg-blue-100 px-3 py-1 text-blue-700 hover:bg-blue-200"
      >
        Edit
      </button>

      <button
        type="button"
        onClick={onDelete}
        className="rounded-md bg-red-100 px-3 py-1 text-red-700 hover:bg-red-200"
      >
        Delete
      </button>
    </div>
  );
}
