import { Suspense } from "react";

import {
  CalendarDays,
  Clock,
  Coffee,
} from "lucide-react";

import { requireRole } from "../../../lib/auth";

import {
  getEmployeeAttendance,
} from "../../../lib/attendance";

import {
  formatDuration,
} from "../../../lib/format";

import DashboardLayout from "../../../components/DashboardLayout";
import DashboardCard from "../../../components/DashboardCard";
import AttendanceTable from "../../../components/AttendanceTable";


async function EmployeeAttendanceContent() {

  const user = await requireRole("employee");

  const records = await getEmployeeAttendance(user.id);


  // Calculate total attendance days

  const totalDays = records.length;


  // Calculate total worked minutes

  const totalWorkedMinutes = records.reduce(
    (total, record) =>
      total + Number(record.worked_minutes),
    0
  );


  // Calculate total break minutes

  const totalBreakMinutes = records.reduce(
    (total, record) =>
      total + Number(record.total_break_minutes),
    0
  );


  return (

    <DashboardLayout
      title="My Attendance"
      email={user.email}
      role="employee"
    >

      {/* Page Heading */}

      <div className="mb-6">

        <h2 className="text-2xl font-bold text-blue-950">
          My Attendance
        </h2>

        <p className="text-gray-500 mt-1">
          View your attendance records and working hours.
        </p>

      </div>


      {/* Summary Cards */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">

        <DashboardCard
          title="Attendance Days"
          value={String(totalDays)}
          icon={CalendarDays}
          color="blue"
        />

        <DashboardCard
          title="Total Worked Hours"
          value={formatDuration(totalWorkedMinutes)}
          icon={Clock}
          color="green"
        />

        <DashboardCard
          title="Total Break Time"
          value={formatDuration(totalBreakMinutes)}
          icon={Coffee}
          color="orange"
        />

      </div>


      {/* Attendance Records */}

      <section className="bg-white rounded-xl border border-gray-200 p-6 mt-6">

        <h3 className="text-lg font-bold text-blue-950 mb-2">
          Attendance Records
        </h3>

        <p className="text-sm text-gray-500 mb-5">
          Your complete attendance history.
        </p>

        <AttendanceTable records={records} />

      </section>


      {/* Information Message */}

      <div className="mt-6 bg-blue-50 border border-blue-100 rounded-lg p-4">

        <p className="text-sm text-blue-700">
          Working hours for active sessions are calculated
          up to the last page refresh. Final working hours
          are recorded when you log out.
        </p>

      </div>

    </DashboardLayout>

  );
}


export default function EmployeeAttendance() {

  return (

    <Suspense
      fallback={
        <p className="p-8">
          Loading attendance records...
        </p>
      }
    >

      <EmployeeAttendanceContent />

    </Suspense>

  );
}