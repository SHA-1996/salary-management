import { Suspense } from "react";

import {
  Users,
  UserCheck,
  UserX,
  Wallet,
} from "lucide-react";

import { requireRole } from "../../../lib/auth";
import { getDashboardStats } from "../../../lib/dashboard";

import DashboardLayout from "../../../components/DashboardLayout";
import DashboardCard from "../../../components/DashboardCard";

async function AdminDashboardContent() {

  const user = await requireRole("admin");

  const stats = await getDashboardStats();

  return (
    <DashboardLayout
      title="HR Admin Dashboard"
      email={user.email}
      role="admin"
    >

      <div className="mb-6">

        <h2 className="text-2xl font-bold text-blue-950">
          Welcome, Administrator
        </h2>

        <p className="text-gray-500 mt-1">
          Manage your employees and staff operations.
        </p>

      </div>

      {/* Dashboard statistics */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <DashboardCard
          title="Total Employees"
          value={String(stats.totalEmployees)}
          icon={Users}
          color="blue"
        />

        <DashboardCard
          title="Active Employees"
          value={String(stats.activeEmployees)}
          icon={UserCheck}
          color="green"
        />

        <DashboardCard
          title="Inactive Employees"
          value={String(stats.inactiveEmployees)}
          icon={UserX}
          color="orange"
        />

        <DashboardCard
          title="Total Active Basic Salaries"
          value={`Rs. ${stats.totalBasicSalary.toLocaleString(
            "en-LK",
            {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            }
          )}`}
          icon={Wallet}
          color="purple"
        />

      </div>

      {/* Recent attendance section */}

      <section className="bg-white rounded-xl border border-gray-200 p-6 mt-6">

        <h3 className="text-lg font-bold text-blue-950 mb-5">
          Recent Employee Attendance
        </h3>

        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left">

            <thead className="bg-slate-100 text-gray-600">

              <tr>
                <th className="p-4">Employee</th>
                <th className="p-4">Login Time</th>
                <th className="p-4">Logout Time</th>
                <th className="p-4">Status</th>
              </tr>

            </thead>

            <tbody>

              <tr>

                <td
                  colSpan={4}
                  className="p-10 text-center text-gray-500"
                >
                  Attendance records will appear here.
                </td>

              </tr>

            </tbody>

          </table>

        </div>

      </section>

    </DashboardLayout>
  );
}

export default function AdminDashboard() {
  return (
    <Suspense
      fallback={
        <p className="p-8">
          Loading dashboard...
        </p>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}