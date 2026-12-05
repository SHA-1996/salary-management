"use client";

import { useState, useEffect } from "react";

import EmployeeForm from "./EmployeeForm";
import type { EmployeeFormData } from "./EmployeeForm";

import EmployeeTable from "./EmployeeTable";
import type { EmployeeRecord } from "./EmployeeTable";

function toFormData(
  employee: EmployeeRecord
): EmployeeFormData {
  return {
    employee_code: employee.employee_code,
    full_name: employee.full_name,
    email: employee.email,
    password: "",
    phone: employee.phone || "",
    department: employee.department || "",
    designation: employee.designation || "",
    joining_date: employee.joining_date.slice(0, 10),
    basic_salary: String(employee.basic_salary),
    status:
      employee.status === "Active"
        ? "Active"
        : "Inactive",
  };
}

export default function EmployeeManagement() {

  const [employees, setEmployees] =
    useState<EmployeeRecord[]>([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);

  const [editingEmployee, setEditingEmployee] =
    useState<EmployeeRecord | null>(null);

  // Retrieve employees from the backend

  async function fetchEmployees() {

    const response = await fetch("/api/employees", {
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to retrieve employees."
      );
    }

    return data.employees as EmployeeRecord[];
  }

  // Load employees when the page opens

  useEffect(() => {

    let cancelled = false;

    fetchEmployees()
      .then((records) => {
        if (!cancelled) {
          setEmployees(records);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setError(error.message);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };

  }, []);

  // Register or update an employee

  async function saveEmployee(
    formData: EmployeeFormData
  ) {

    setError("");
    setSuccess("");

    const url = editingEmployee
      ? `/api/employees/${editingEmployee.id}`
      : "/api/employees";

    const method = editingEmployee
      ? "PUT"
      : "POST";

    const response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to save employee."
      );
    }

    setSuccess(data.message || "Employee saved.");
    setShowForm(false);
    setEditingEmployee(null);

    try {
      setEmployees(await fetchEmployees());
    } catch {
      setError(
        "Employee saved, but the list could not refresh. Please reload the page."
      );
    }
  }

  // Deactivate or reactivate an employee

  async function changeEmployeeStatus(
    employee: EmployeeRecord
  ) {

    const isActive = employee.status === "Active";

    const action = isActive
      ? "deactivate"
      : "reactivate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${employee.full_name}?`
    );

    if (!confirmed) return;

    setBusy(true);
    setError("");
    setSuccess("");

    try {

      const response = await fetch(
        `/api/employees/${employee.id}`,
        {
          method: isActive ? "DELETE" : "PUT",

          headers: {
            "Content-Type": "application/json",
          },

          ...(isActive
            ? {}
            : {
                body: JSON.stringify({
                  ...toFormData(employee),
                  status: "Active",
                }),
              }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to change employee status."
        );
      }

      setSuccess(data.message || "Status updated.");

      try {
        setEmployees(await fetchEmployees());
      } catch {
        setError(
          "Status updated, but the list could not refresh. Please reload the page."
        );
      }

    } catch (error) {

      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );

    } finally {
      setBusy(false);
    }
  }

  // Calculate employee statistics

  const totalEmployees = employees.length;

  const activeEmployees = employees.filter(
    (employee) => employee.status === "Active"
  ).length;

  const inactiveEmployees =
    totalEmployees - activeEmployees;

  // Search and filter employees

  const filteredEmployees = employees.filter(
    (employee) => {

      const keyword = search.trim().toLowerCase();

      const matchesSearch = [
        employee.employee_code,
        employee.full_name,
        employee.email,
        employee.department || "",
        employee.designation || "",
      ].some((value) =>
        value.toLowerCase().includes(keyword)
      );

      const currentStatus =
        employee.status === "Active"
          ? "Active"
          : "Inactive";

      const matchesStatus =
        statusFilter === "All" ||
        currentStatus === statusFilter;

      return matchesSearch && matchesStatus;
    }
  );

  return (
    <div className="space-y-6 text-slate-800">

      {/* Page heading */}

      <div>

        <h1 className="text-2xl font-bold text-blue-950">
          Employee Management
        </h1>

        <p className="text-slate-500 mt-1">
          Register, update and manage employee accounts.
        </p>

      </div>

      {/* Employee statistics */}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

        <div className="bg-white p-6 rounded-xl border shadow-sm">

          <p className="text-slate-500">
            Total Employees
          </p>

          <h2 className="text-3xl font-bold text-blue-700 mt-3">
            {loading ? "—" : totalEmployees}
          </h2>

        </div>

        <div className="bg-white p-6 rounded-xl border shadow-sm">

          <p className="text-slate-500">
            Active Employees
          </p>

          <h2 className="text-3xl font-bold text-green-600 mt-3">
            {loading ? "—" : activeEmployees}
          </h2>

        </div>

        <div className="bg-white p-6 rounded-xl border shadow-sm">

          <p className="text-slate-500">
            Inactive Employees
          </p>

          <h2 className="text-3xl font-bold text-red-600 mt-3">
            {loading ? "—" : inactiveEmployees}
          </h2>

        </div>

      </div>

      {/* Messages */}

      {success && (
        <div className="bg-green-100 text-green-700 p-4 rounded-lg">
          {success}
        </div>
      )}

      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded-lg">
          {error}
        </div>
      )}

      {/* Employee table section */}

      <div className="bg-white rounded-xl border shadow-sm">

        <div className="p-5 flex flex-col lg:flex-row gap-4 justify-between">

          <div className="flex flex-col sm:flex-row gap-3">

            <input
              type="search"
              aria-label="Search employees"
              placeholder="Search employees..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              className="border border-slate-300 rounded-lg px-4 py-2.5 outline-none focus:border-blue-600"
            />

            <select
              aria-label="Filter employee status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              className="border border-slate-300 rounded-lg px-4 py-2.5"
            >

              <option value="All">
                All Statuses
              </option>

              <option value="Active">
                Active
              </option>

              <option value="Inactive">
                Inactive
              </option>

            </select>

          </div>

          <button
            disabled={busy}
            onClick={() => {
              setEditingEmployee(null);
              setShowForm(true);
            }}
            className="bg-blue-700 text-white px-5 py-2.5 rounded-lg hover:bg-blue-800 disabled:opacity-50"
          >
            + Add Employee
          </button>

        </div>

        {loading ? (

          <p className="text-center p-10 text-slate-500">
            Loading employees...
          </p>

        ) : (

          <EmployeeTable
            employees={filteredEmployees}
            busy={busy}
            onEdit={(employee) => {
              setEditingEmployee(employee);
              setShowForm(true);
            }}
            onStatusChange={changeEmployeeStatus}
          />

        )}

        <div className="p-4 text-sm text-slate-500">

          Showing {filteredEmployees.length} of{" "}
          {totalEmployees} employees

        </div>

      </div>

      {/* Employee registration and editing form */}

      {showForm && (

        <EmployeeForm
          key={editingEmployee?.id ?? "new"}
          initialData={
            editingEmployee
              ? toFormData(editingEmployee)
              : undefined
          }
          onSubmit={saveEmployee}
          onCancel={() => {
            setShowForm(false);
            setEditingEmployee(null);
          }}
        />

      )}

    </div>
  );
}