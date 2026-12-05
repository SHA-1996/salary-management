import { Suspense } from "react";
import Link from "next/link";

import {
  Users,
  CalendarCheck,
  UserCheck,
  Clock,
} from "lucide-react";

import { requireRole } from "../../../lib/auth";

import {
  getAdminAttendance,
  getAdminAttendanceStats,
} from "../../../lib/attendance";

import DashboardLayout from "../../../components/DashboardLayout";
import DashboardCard from "../../../components/DashboardCard";
import AttendanceTable from "../../../components/AttendanceTable";


// Define search parameters

interface AttendancePageProps {
  searchParams: Promise<{
    search?: string;
    date?: string;
  }>;
}


async function AdminAttendanceContent({
  searchParams,
}: AttendancePageProps) {

  // Verify HR Admin authentication

  const user = await requireRole("admin");


  // Retrieve search and date filters

  const params = await searchParams;

  const search =
    typeof params.search === "string"
      ? params.search.trim()
      : "";

  const workDate =
    typeof params.date === "string"
      ? params.date
      : "";


  // Retrieve attendance information

  const records = await getAdminAttendance(
    search,
    workDate
  );

  const stats = await getAdminAttendanceStats();


  return (

    <DashboardLayout
      title="Attendance Management"
      email={user.email}
      role="admin"
    >

      {/* Page Heading */}

      <div className="mb-6">

        <h2 className="text-2xl font-bold text-blue-950">
          Attendance Management
        </h2>

        <p className="text-gray-500 mt-1">
          Monitor and review employee attendance records.
        </p>

      </div>


      {/* Attendance Statistics */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <DashboardCard
          title="Active Employees"
          value={String(stats.activeEmployees)}
          icon={Users}
          color="blue"
        />

        <DashboardCard
          title="Attended Today"
          value={String(stats.attendedToday)}
          icon={CalendarCheck}
          color="green"
        />

        <DashboardCard
          title="Currently Working"
          value={String(stats.currentlyWorking)}
          icon={UserCheck}
          color="purple"
        />

        <DashboardCard
          title="Late Today"
          value={String(stats.lateToday)}
          icon={Clock}
          color="orange"
        />

      </div>


      {/* Search and Date Filters */}

      <section className="bg-white rounded-xl border border-gray-200 p-6 mt-6">

        <h3 className="text-lg font-bold text-blue-950 mb-5">
          Filter Attendance Records
        </h3>

        <form
          action="/admin/attendance"
          method="GET"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-end"
        >

          <div>

            <label
              htmlFor="search"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Search Employee
            </label>

            <input
              id="search"
              type="text"
              name="search"
              defaultValue={search}
              placeholder="Employee name or ID"
              maxLength={100}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
            />

          </div>


          <div>

            <label
              htmlFor="date"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Work Date
            </label>

            <input
              id="date"
              type="date"
              name="date"
              defaultValue={workDate}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
            />

          </div>


          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-5 py-3 rounded-lg"
          >
            Search
          </button>


          <Link
            href="/admin/attendance"
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium px-5 py-3 rounded-lg text-center"
          >
            Reset Filters
          </Link>

        </form>

      </section>


      {/* Employee Attendance Records */}

      <section className="bg-white rounded-xl border border-gray-200 p-6 mt-6">

        <div className="flex flex-wrap justify-between items-center gap-3 mb-5">

          <h3 className="text-lg font-bold text-blue-950">
            Employee Attendance Records
          </h3>

          <span className="text-sm text-gray-500">
            {records.length} record(s) found
          </span>

        </div>


        <AttendanceTable
          records={records}
          showEmployee={true}
        />

      </section>


      {/* Information Message */}

      <div className="mt-6 bg-blue-50 border border-blue-100 rounded-lg p-4">

        <p className="text-sm text-blue-700">
          Attendance information is automatically recorded
          when employees log in and log out.
          Refresh the page to update current working hours.
          Summary cards show company-wide statistics.
        </p>

      </div>

    </DashboardLayout>

  );
}


export default function AdminAttendance({
  searchParams,
}: AttendancePageProps) {

  return (

    <Suspense
      fallback={
        <p className="p-8">
          Loading attendance records...
        </p>
      }
    >

      <AdminAttendanceContent
        searchParams={searchParams}
      />

    </Suspense>

  );
}