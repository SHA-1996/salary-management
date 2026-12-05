"use client";

import { useState } from "react";
import type { FormEvent } from "react";

export interface EmployeeFormData {
  employee_code: string;
  full_name: string;
  email: string;
  password: string;
  phone: string;
  department: string;
  designation: string;
  joining_date: string;
  basic_salary: string;
  status: "Active" | "Inactive";
}

interface EmployeeFormProps {
  initialData?: EmployeeFormData;
  onSubmit: (data: EmployeeFormData) => Promise<void>;
  onCancel: () => void;
}

const emptyForm: EmployeeFormData = {
  employee_code: "",
  full_name: "",
  email: "",
  password: "",
  phone: "",
  department: "",
  designation: "",
  joining_date: "",
  basic_salary: "",
  status: "Active",
};

export default function EmployeeForm({
  initialData,
  onSubmit,
  onCancel,
}: EmployeeFormProps) {
  const [form, setForm] = useState<EmployeeFormData>(
    initialData || emptyForm
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isEditing = Boolean(initialData);

  function updateField(
    field: keyof EmployeeFormData,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      await onSubmit(form);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to save employee."
      );
    } finally {
      setLoading(false);
    }
  }

  const inputStyle =
    "w-full border border-slate-300 rounded-lg px-3 py-2.5 outline-none focus:border-blue-600 bg-white text-slate-900";

  const fields = [
    {
      name: "employee_code",
      label: "Employee Code",
      type: "text",
      required: true,
    },
    {
      name: "full_name",
      label: "Full Name",
      type: "text",
      required: true,
    },
    {
      name: "email",
      label: "Email Address",
      type: "email",
      required: true,
    },
    {
      name: "password",
      label: isEditing
        ? "New Password (Optional)"
        : "Password",
      type: "password",
      required: !isEditing,
    },
    {
      name: "phone",
      label: "Phone Number",
      type: "tel",
      required: false,
    },
    {
      name: "department",
      label: "Department",
      type: "text",
      required: false,
    },
    {
      name: "designation",
      label: "Designation",
      type: "text",
      required: false,
    },
    {
      name: "joining_date",
      label: "Joining Date",
      type: "date",
      required: true,
    },
    {
      name: "basic_salary",
      label: "Basic Salary (LKR)",
      type: "number",
      required: true,
    },
  ] as const;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">

      <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">

        <div className="border-b p-6">

          <h2 className="text-2xl font-bold text-blue-950">
            {isEditing
              ? "Edit Employee"
              : "Register New Employee"}
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Enter the employee information below.
          </p>

        </div>

        <form onSubmit={handleSubmit} className="p-6">

          {error && (
            <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {fields.map((field) => (
              <div key={field.name}>

                <label
                  htmlFor={field.name}
                  className="block text-sm font-medium text-slate-700 mb-2"
                >
                  {field.label}
                </label>

                <input
                  id={field.name}
                  type={field.type}
                  value={form[field.name]}
                  required={field.required}
                  min={
                    field.name === "basic_salary"
                      ? "0"
                      : undefined
                  }
                  step={
                    field.name === "basic_salary"
                      ? "0.01"
                      : undefined
                  }
                  autoComplete={
                    field.name === "password"
                      ? "new-password"
                      : undefined
                  }
                  onChange={(event) =>
                    updateField(
                      field.name,
                      event.target.value
                    )
                  }
                  className={inputStyle}
                />

              </div>
            ))}

            <div>

              <label
                htmlFor="status"
                className="block text-sm font-medium text-slate-700 mb-2"
              >
                Employment Status
              </label>

              <select
                id="status"
                value={form.status}
                onChange={(event) =>
                  updateField(
                    "status",
                    event.target.value
                  )
                }
                className={inputStyle}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

            </div>

          </div>

          <div className="flex justify-end gap-3 mt-8 border-t pt-5">

            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="px-5 py-2.5 border rounded-lg text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 bg-blue-700 text-white rounded-lg hover:bg-blue-800 disabled:opacity-50"
            >
              {loading
                ? "Saving..."
                : isEditing
                  ? "Update Employee"
                  : "Register Employee"}
            </button>

          </div>

        </form>

      </div>

    </div>
  );
}