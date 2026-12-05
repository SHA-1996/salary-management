import { Suspense } from "react";
import { requireRole } from "../../../lib/auth";
import LogoutButton from "../../../components/LogoutButton";

async function AdminDashboardContent() {
  const user = await requireRole("admin");

  return (
    <main className="min-h-screen bg-slate-100 p-8 text-gray-900">

      <div className="flex justify-between items-center mb-8">

        <h1 className="text-3xl font-bold text-blue-900">
          HR Admin Dashboard
        </h1>

        <LogoutButton />

      </div>

      <div className="bg-white p-6 rounded-xl shadow mb-6">

        <h2 className="text-xl font-semibold">
          Welcome, HR Administrator
        </h2>

        <p className="text-gray-600 mt-2">
          {user.email}
        </p>

      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-gray-500">Account Role</h3>
          <p className="text-xl font-bold mt-2">
            HR Admin
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-gray-500">Portal Access</h3>
          <p className="text-xl font-bold mt-2">
            Administration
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

export default function AdminDashboard() {
  return (
    <Suspense fallback={<p className="p-8">Loading dashboard...</p>}>
      <AdminDashboardContent />
    </Suspense>
  );
}