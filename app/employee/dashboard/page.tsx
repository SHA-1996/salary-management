import { Suspense } from "react";
import { requireRole } from "../../../lib/auth";
import LogoutButton from "../../../components/LogoutButton";

async function EmployeeDashboardContent() {
  const user = await requireRole("employee");

  return (
    <main className="min-h-screen bg-slate-100 p-8 text-gray-900">

      <div className="flex justify-between items-center mb-8">

        <h1 className="text-3xl font-bold text-blue-900">
          Employee Dashboard
        </h1>

        <LogoutButton />

      </div>

      <div className="bg-white p-6 rounded-xl shadow mb-6">

        <h2 className="text-xl font-semibold">
          Welcome, Employee
        </h2>

        <p className="text-gray-600 mt-2">
          {user.email}
        </p>

      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-gray-500">Working Schedule</h3>
          <p className="text-xl font-bold mt-2">
            08:00 AM - 05:00 PM
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-gray-500">Account Role</h3>
          <p className="text-xl font-bold mt-2">
            Employee
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-gray-500">Session Status</h3>
          <p className="text-xl font-bold text-green-600 mt-2">
            Authenticated
          </p>
        </div>

      </div>

    </main>
  );
}

export default function EmployeeDashboard() {
  return (
    <Suspense fallback={<p className="p-8">Loading dashboard...</p>}>
      <EmployeeDashboardContent />
    </Suspense>
  );
}