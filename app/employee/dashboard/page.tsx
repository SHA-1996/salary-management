
import { Suspense } from "react";
import Link from "next/link";

import {
  Clock,
  Timer,
  Coffee,
  Activity,
  CheckCircle,
} from "lucide-react";

import { requireRole } from "../../../lib/auth";

import {
  getEmployeeAttendanceInfo,
} from "../../../lib/attendance";

import {
  getEmployeeBreakInfo,
} from "../../../lib/breaks";

import {
  formatTime,
  formatDuration,
  formatDate,
} from "../../../lib/format";

import DashboardLayout from "../../../components/DashboardLayout";
import DashboardCard from "../../../components/DashboardCard";
import AttendanceTable from "../../../components/AttendanceTable";


// =============================================
// EMPLOYEE DASHBOARD CONTENT
// =============================================

async function EmployeeDashboardContent() {

  // Verify employee authentication

  const user = await requireRole("employee");


  // Retrieve attendance information

  const info = await getEmployeeAttendanceInfo(
    user.id
  );


  // Retrieve break information

  const breakInfo = await getEmployeeBreakInfo(
    user.id
  );


  // Identify current attendance

  const attendance = info.currentAttendance;


  // Identify active break

  const isOnBreak =
    breakInfo.activeBreak !== null;


  // Identify employee session status

  const sessionStatus = !attendance

    ? "Not Started"

    : attendance.logout_time

      ? "Completed"

      : isOnBreak

        ? "On Break"

        : "Working";


  // Display employee dashboard

  return (

    <DashboardLayout
      title="Employee Dashboard"
      email={user.email}
      role="employee"
    >

      <div className="space-y-6">


        {/* Welcome section */}

        <div>

          <h1 className="text-2xl font-bold text-gray-800">

            Welcome, {info.full_name}

          </h1>

          <p className="mt-1 text-sm text-gray-500">

            Employee ID: {info.employee_code}

          </p>

        </div>


        {/* Attendance summary cards */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <DashboardCard
            title="Session Login Time"
            value={formatTime(
              attendance?.login_time ?? null
            )}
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
            icon={Activity}
            color={
              sessionStatus === "On Break"
                ? "orange"
                : sessionStatus === "Working"
                  ? "green"
                  : "blue"
            }
          />

        </div>


        {/* Break summary */}

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

          <h2 className="text-lg font-semibold text-gray-800">

            Break Summary

          </h2>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">

            <div className="rounded-lg bg-gray-50 p-4">

              <div className="flex items-center gap-2 text-gray-600">

                <CheckCircle
                  size={20}
                  className="text-green-600"
                />

                Completed Breaks — Active Session

              </div>

              <p className="mt-2 text-2xl font-bold text-gray-800">

                {breakInfo.completedBreaks}

              </p>

            </div>


            <div className="rounded-lg bg-gray-50 p-4">

              <div className="flex items-center gap-2 text-gray-600">

                <Coffee
                  size={20}
                  className="text-orange-600"
                />

                Current Break Duration

              </div>

              <p className="mt-2 text-2xl font-bold text-gray-800">

                {formatDuration(
                  breakInfo.activeBreak
                    ?.duration_minutes ?? 0
                )}

              </p>

            </div>

          </div>


          {/* Current break status */}

          <div
            className={`mt-4 rounded-lg p-4 text-sm ${
              isOnBreak
                ? "bg-orange-50 text-orange-700"
                : "bg-blue-50 text-blue-700"
            }`}
          >

            {isOnBreak

              ? "You are currently on break. Remember to end your break when you return."

              : attendance && !attendance.logout_time

                ? "You are currently working."

                : "There is no active working session."

            }

          </div>


          <Link
            href="/employee/breaks"
            className="mt-4 inline-block rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >

            Manage Break Time

          </Link>

        </div>


        {/* Daily work schedule */}

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

          <h2 className="text-lg font-semibold text-gray-800">

            Daily Work Schedule

          </h2>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">

            <div className="rounded-lg bg-gray-50 p-4">

              <p className="text-sm text-gray-500">
                Scheduled Start Time
              </p>

              <p className="mt-1 font-semibold text-gray-800">
                08:00 AM
              </p>

            </div>

            <div className="rounded-lg bg-gray-50 p-4">

              <p className="text-sm text-gray-500">
                Scheduled End Time
              </p>

              <p className="mt-1 font-semibold text-gray-800">
                05:00 PM
              </p>

            </div>

            <div className="rounded-lg bg-gray-50 p-4">

              <p className="text-sm text-gray-500">
                Work Date
              </p>

              <p className="mt-1 font-semibold text-gray-800">

                {attendance
                  ? formatDate(attendance.work_date)
                  : "—"}

              </p>

            </div>

            <div className="rounded-lg bg-gray-50 p-4">

              <p className="text-sm text-gray-500">
                Recorded Logout Time
              </p>

              <p className="mt-1 font-semibold text-gray-800">

                {formatTime(
                  attendance?.logout_time ?? null
                )}

              </p>

            </div>

          </div>

        </div>


        {/* Quick actions */}

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

          <h2 className="text-lg font-semibold text-gray-800">

            Quick Actions

          </h2>

          <div className="mt-4 flex flex-wrap gap-3">

            <Link
              href="/employee/attendance"
              className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              My Attendance
            </Link>

            <Link
              href="/employee/breaks"
              className="rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-600"
            >
              Break Time
            </Link>

            <Link
              href="/employee/leaves"
              className="rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700"
            >
              My Leaves
            </Link>

          </div>

        </div>


        {/* Recent attendance */}

        <div className="space-y-3">

          <div className="flex items-center justify-between">

            <h2 className="text-lg font-semibold text-gray-800">

              Recent Attendance

            </h2>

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

        </div>


        {/* Information */}

        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-700">

          Refresh this page to view updated working
          hours, break durations and session status.

        </div>

      </div>

    </DashboardLayout>

  );

}


// =============================================
// MAIN PAGE COMPONENT
// =============================================

export default function EmployeeDashboardPage() {

  return (

    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gray-100">

          <p className="text-lg font-medium text-gray-600">

            Loading employee dashboard...

          </p>

        </div>
      }
    >

      <EmployeeDashboardContent />

    </Suspense>

  );

}
