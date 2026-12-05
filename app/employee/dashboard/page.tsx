import { Suspense } from "react";
import Link from "next/link";

import {
  Clock,
  Timer,
  Coffee,
  ShieldCheck,
} from "lucide-react";

import { requireRole } from "../../../lib/auth";
import DashboardLayout from "../../../components/DashboardLayout";
import DashboardCard from "../../../components/DashboardCard";

async function EmployeeDashboardContent() {

  const user = await requireRole("employee");

  return (
    <DashboardLayout
      title="Employee Dashboard"
      email={user.email}
      role="employee"
    >

      <div className="mb-6">

        <h2 className="text-2xl font-bold text-blue-950">
          Welcome, Employee
        </h2>

        <p className="text-gray-500 mt-1">
          Manage your attendance and daily work information.
        </p>

      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <DashboardCard
          title="Today's Login Time"
          value="—"
          icon={Clock}
          color="blue"
        />

        <DashboardCard
          title="Working Hours"
          value="—"
          icon={Timer}
          color="green"
        />

        <DashboardCard
          title="Break Duration"
          value="—"
          icon={Coffee}
          color="orange"
        />

        <DashboardCard
          title="Session Status"
          value="Active"
          icon={ShieldCheck}
          color="purple"
        />

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">

        <section className="bg-white rounded-xl border border-gray-200 p-6">

          <h3 className="text-lg font-bold text-blue-950 mb-5">
            Working Schedule
          </h3>

          <div className="flex justify-between py-3 border-b border-gray-200">

            <span className="text-gray-500">
              Starting Time
            </span>

            <span className="font-semibold">
              08:00 AM
            </span>

          </div>

          <div className="flex justify-between py-3">

            <span className="text-gray-500">
              Ending Time
            </span>

            <span className="font-semibold">
              05:00 PM
            </span>

          </div>

          <p className="mt-5 bg-blue-50 text-blue-700 p-3 rounded-lg text-sm">
            Attendance tracking will be available in an upcoming lesson.
          </p>

        </section>

        <section className="bg-white rounded-xl border border-gray-200 p-6">

          <h3 className="text-lg font-bold text-blue-950 mb-5">
            Quick Actions
          </h3>

          <div className="space-y-3">

            <Link
              href="/employee/attendance"
              className="block text-center bg-blue-50 hover:bg-blue-100 text-blue-900 p-3 rounded-lg"
            >
              View Attendance
            </Link>

            <Link
              href="/employee/breaks"
              className="block text-center bg-blue-50 hover:bg-blue-100 text-blue-900 p-3 rounded-lg"
            >
              Manage Break Time
            </Link>

            <Link
              href="/employee/leaves"
              className="block text-center bg-blue-50 hover:bg-blue-100 text-blue-900 p-3 rounded-lg"
            >
              Apply for Leave
            </Link>

          </div>

        </section>

      </div>

    </DashboardLayout>
  );
}

export default function EmployeeDashboard() {
  return (
    <Suspense fallback={<p className="p-8">Loading dashboard...</p>}>
      <EmployeeDashboardContent />
    </Suspense>
  );
}