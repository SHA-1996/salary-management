import { Suspense } from "react";
import Link from "next/link";

import {
  Users,
  UserCheck,
  UserX,
  Wallet,
  CalendarCheck,
  Activity,
  Clock,
} from "lucide-react";

import { requireRole } from "../../../lib/auth";

import {
  getDashboardStats,
} from "../../../lib/dashboard";

import {
  getAdminAttendance,
  getAdminAttendanceStats,
} from "../../../lib/attendance";

import DashboardLayout from "../../../components/DashboardLayout";
import DashboardCard from "../../../components/DashboardCard";
import AttendanceTable from "../../../components/AttendanceTable";


async function AdminDashboardContent() {

  // Verify HR Admin authentication

  const user = await requireRole("admin");


  // Retrieve employee statistics

  const stats = await getDashboardStats();


  // Retrieve attendance statistics

  const attendanceStats =
    await getAdminAttendanceStats();


  // Retrieve attendance records

  const records = await getAdminAttendance();


  // Select the latest five records

  const recentAttendance = records.slice(0, 5);


  return (

    <DashboardLayout
      title="HR Admin Dashboard"
      email={user.email}
      role="admin"
    >

      {/* Welcome Section */}

      <div className="mb-6">

        <h2 className="text-2xl font-bold text-blue-950">
          Welcome, Administrator
        </h2>

        <p className="text-gray-500 mt-1">
          Manage your employees and staff operations.
        </p>

      </div>


      {/* Employee Statistics */}

      <h3 className="text-lg font-bold text-blue-950 mb-4">
        Employee Overview
      </h3>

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
          value={`LKR ${stats.totalBasicSalary.toLocaleString("en-LK", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`}
          icon={Wallet}
          color="purple"
        />

      </div>


      {/* Attendance Statistics */}

      <h3 className="text-lg font-bold text-blue-950 mt-8 mb-4">
        Attendance Overview
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">

        <DashboardCard
          title="Attended Today"
          value={String(attendanceStats.attendedToday)}
          icon={CalendarCheck}
          color="green"
        />

        <DashboardCard
          title="Currently Working"
          value={String(attendanceStats.currentlyWorking)}
          icon={Activity}
          color="purple"
        />

        <DashboardCard
          title="Late Today"
          value={String(attendanceStats.lateToday)}
          icon={Clock}
          color="orange"
        />

      </div>


      {/* Recent Employee Attendance */}

      <section className="bg-white rounded-xl border border-gray-200 p-6 mt-6">

        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">

          <h3 className="text-lg font-bold text-blue-950">
            Recent Employee Attendance
          </h3>

          <Link
            href="/admin/attendance"
            className="text-sm font-semibold text-blue-600 hover:underline"
          >
            View All Records
          </Link>

        </div>

        <AttendanceTable
          records={recentAttendance}
          showEmployee={true}
        />

      </section>


      {/* Information Message */}

      <div className="mt-6 bg-blue-50 border border-blue-100 rounded-lg p-4">

        <p className="text-sm text-blue-700">
          Employee and attendance statistics are retrieved
          from the database. Refresh the dashboard to view
          the latest attendance information.
        </p>

      </div>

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