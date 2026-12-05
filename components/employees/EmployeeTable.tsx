"use client";

export interface EmployeeRecord {
  id: number;
  user_id: number;
  employee_code: string;
  full_name: string;
  email: string;
  phone: string | null;
  department: string | null;
  designation: string | null;
  joining_date: string;
  basic_salary: number | string;
  status: "Active" | "Inactive" | null;
}

interface EmployeeTableProps {
  employees: EmployeeRecord[];
  onEdit: (employee: EmployeeRecord) => void;
  onStatusChange: (
    employee: EmployeeRecord
  ) => Promise<void>;
  busy: boolean;
}

export default function EmployeeTable({
  employees,
  onEdit,
  onStatusChange,
  busy,
}: EmployeeTableProps) {

  return (
    <div className="overflow-x-auto">

      <table className="w-full text-sm text-left">

        <thead className="bg-slate-100 text-slate-700">

          <tr>
            <th className="p-4">Code</th>
            <th className="p-4">Employee</th>
            <th className="p-4">Department</th>
            <th className="p-4">Designation</th>
            <th className="p-4">Basic Salary</th>
            <th className="p-4">Status</th>
            <th className="p-4">Actions</th>
          </tr>

        </thead>

        <tbody>

          {employees.length === 0 && (
            <tr>
              <td
                colSpan={7}
                className="text-center p-10 text-slate-500"
              >
                No employees found.
              </td>
            </tr>
          )}

          {employees.map((employee) => (

            <tr
              key={employee.id}
              className="border-b border-slate-200 hover:bg-slate-50"
            >

              <td className="p-4 font-medium">
                {employee.employee_code}
              </td>

              <td className="p-4">

                <p className="font-semibold text-slate-800">
                  {employee.full_name}
                </p>

                <p className="text-xs text-slate-500 mt-1">
                  {employee.email}
                </p>

              </td>

              <td className="p-4">
                {employee.department || "-"}
              </td>

              <td className="p-4">
                {employee.designation || "-"}
              </td>

              <td className="p-4 whitespace-nowrap">
                Rs.{" "}
                {Number(
                  employee.basic_salary
                ).toLocaleString("en-LK", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </td>

              <td className="p-4">

                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    employee.status === "Active"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {employee.status === "Active"
                    ? "Active"
                    : "Inactive"}
                </span>

              </td>

              <td className="p-4">

                <div className="flex gap-2">

                  <button
                    disabled={busy}
                    onClick={() => onEdit(employee)}
                    className="bg-blue-100 text-blue-700 px-3 py-2 rounded-lg hover:bg-blue-200 disabled:opacity-50"
                  >
                    Edit
                  </button>

                  <button
                    disabled={busy}
                    onClick={() =>
                      onStatusChange(employee)
                    }
                    className={`px-3 py-2 rounded-lg disabled:opacity-50 ${
                      employee.status === "Active"
                        ? "bg-red-100 text-red-700 hover:bg-red-200"
                        : "bg-green-100 text-green-700 hover:bg-green-200"
                    }`}
                  >
                    {employee.status === "Active"
                      ? "Deactivate"
                      : "Activate"}
                  </button>

                </div>

              </td>

            </tr>

          ))}

        </tbody>

      </table>

    </div>
  );
}