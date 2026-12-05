import { Suspense } from "react";
import Link from "next/link";

import {
  Clock,
  Timer,
  Coffee,
  ShieldCheck,
} from "lucide-react";

import { requireRole } from "../../../lib/auth";

import {
  getEmployeeAttendanceInfo,
} from "../../../lib/attendance";

import {
  formatTime,
  formatDuration,
  formatDate,
} from "../../../lib/format";

import DashboardLayout from "../../../components/DashboardLayout";
import DashboardCard from "../../../components/DashboardCard";
import AttendanceTable from "../../../components/AttendanceTable";


async function EmployeeDashboardContent() {

  const user = await requireRole("employee");

  const info = await getEmployeeAttendanceInfo(user.id);

  const attendance = info.currentAttendance;

  const sessionStatus = !attendance
    ? "Not Started"
    : attendance.logout_time
      ? "Completed"
      : "Working";


  return (

    <DashboardLayout
      title="Employee Dashboard"
      email={user.email}
      role="employee"
    >

      {/* Welcome Section */}

      <div className="mb-6">

        <h2 className="text-2xl font-bold text-blue-950">
          Welcome, {info.full_name}
        </h2>

        <p className="text-gray-500 mt-1">
          Employee ID: {info.employee_code}
        </p>

        <p className="text-gray-500 mt-1">
          Manage your attendance and daily work information.
        </p>

      </div>


      {/* Dashboard Cards */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <DashboardCard
          title="Session Login Time"
          value={formatTime(attendance?.login_time ?? null)}
          icon={Clock}
          color="blue"
        />

        <DashboardCard
          title="Working Hours"
          value={formatDuration(
            attendance?.worked_minutes ?? 0
          )}
          icon={Timer}
          color="green"
        />

        <DashboardCard
          title="Break Duration"
          value={formatDuration(
            attendance?.total_break_minutes ?? 0
          )}
          icon={Coffee}
          color="orange"
        />

        <DashboardCard
          title="Session Status"
          value={sessionStatus}
          icon={ShieldCheck}
          color="purple"
        />

      </div>


      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">


        {/* Working Schedule */}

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

          <div className="flex justify-between py-3 border-b border-gray-200">

            <span className="text-gray-500">
              Ending Time
            </span>

            <span className="font-semibold">
              05:00 PM
            </span>

          </div>

          <div className="flex justify-between py-3 border-b border-gray-200">

            <span className="text-gray-500">
              Work Date
            </span>

            <span className="font-semibold">
              {attendance
                ? formatDate(attendance.work_date)
                : "—"}
            </span>

          </div>

          <div className="flex justify-between py-3 border-b border-gray-200">

            <span className="text-gray-500">
              Recorded Logout Time
            </span>

            <span className="font-semibold">
              {formatTime(
                attendance?.logout_time ?? null
              )}
            </span>

          </div>

          <div className="flex justify-between py-3">

            <span className="text-gray-500">
              Attendance Status
            </span>

            <span
              className={`font-semibold ${
                attendance?.status === "On Time"
                  ? "text-green-600"
                  : attendance?.status === "Late"
                    ? "text-orange-600"
                    : "text-gray-500"
              }`}
            >
              {attendance?.status ?? "Not Recorded"}
            </span>

          </div>

          <p className="mt-5 bg-blue-50 text-blue-700 p-3 rounded-lg text-sm">
            Your attendance is automatically recorded
            when you log in and log out.
            Refresh this page to update working hours.
          </p>

        </section>


        {/* Quick Actions */}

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


      {/* Recent Attendance History */}

      <section className="bg-white rounded-xl border border-gray-200 p-6 mt-6">

        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">

          <h3 className="text-lg font-bold text-blue-950">
            Recent Attendance History
          </h3>

          <Link
            href="/employee/attendance"
            className="text-sm font-semibold text-blue-600 hover:underline"
          >
            View All Records
          </Link>

        </div>

        <AttendanceTable
          records={info.recentAttendance}
        />

      </section>

    </DashboardLayout>

  );
}


export default function EmployeeDashboard() {

  return (

    <Suspense
      fallback={
        <p className="p-8">Loading dashboard...</p>
      }
    >

      <EmployeeDashboardContent />

    </Suspense>

  );
}