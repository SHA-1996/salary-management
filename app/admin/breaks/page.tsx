
import { Suspense } from "react";

import Link from "next/link";

import {
  Coffee,
  List,
  CheckCircle,
  Clock,
  Search,
} from "lucide-react";

import { requireRole } from "../../../lib/auth";

import {
  getAdminBreakRecords,
  getAdminBreakStats,
} from "../../../lib/breaks";

import {
  formatDuration,
} from "../../../lib/format";

import DashboardLayout from "../../../components/DashboardLayout";

import DashboardCard from "../../../components/DashboardCard";

import BreakTable from "../../../components/BreakTable";


// =============================================
// PAGE PROPERTIES
// =============================================

interface BreakPageProps {

  searchParams: Promise<{
    search?: string;
    date?: string;
  }>;

}


// =============================================
// HR ADMIN BREAK CONTENT
// =============================================

async function AdminBreakContent({
  searchParams,
}: BreakPageProps) {


  // Verify HR Admin authentication

  const user = await requireRole("admin");


  // Retrieve search parameters

  const params = await searchParams;


  // Retrieve employee search value

  const search =
    typeof params.search === "string"
      ? params.search.trim()
      : "";


  // Retrieve selected work date

  const workDate =
    typeof params.date === "string"
      ? params.date
      : "";


  // Retrieve break records

  const records = await getAdminBreakRecords(
    search,
    workDate
  );


  // Retrieve HR statistics

  const stats = await getAdminBreakStats();


  // Display HR Break Management page

  return (

    <DashboardLayout
      title="Break Management"
      email={user.email}
      role="admin"
    >

      <div className="space-y-6">


        {/* Page heading */}

        <div>

          <h1 className="text-2xl font-bold text-gray-800">

            Break Management

          </h1>

          <p className="mt-1 text-sm text-gray-500">

            Monitor employee break sessions and durations.

          </p>

        </div>


        {/* Summary cards */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">


          <DashboardCard
            title="Employees On Break"
            value={String(
              stats.employeesOnBreak
            )}
            icon={Coffee}
            color="orange"
          />


          <DashboardCard
            title="Today's Breaks"
            value={String(
              stats.totalBreaksToday
            )}
            icon={List}
            color="blue"
          />


          <DashboardCard
            title="Completed Today"
            value={String(
              stats.completedBreaksToday
            )}
            icon={CheckCircle}
            color="green"
          />


          <DashboardCard
            title="Today's Break Duration"
            value={formatDuration(
              stats.totalBreakMinutesToday
            )}
            icon={Clock}
            color="purple"
          />

        </div>


        {/* Search and filter section */}

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

          <h2 className="text-lg font-semibold text-gray-800">

            Filter Break Records

          </h2>

          <p className="mt-1 text-sm text-gray-500">

            Search employee break records by name,
            employee code or work date.

          </p>


          <form
            action="/admin/breaks"
            method="GET"
            className="mt-5 grid grid-cols-1 items-end gap-4 md:grid-cols-4"
          >


            {/* Employee search */}

            <div className="md:col-span-2">

              <label
                htmlFor="search"
                className="mb-2 block text-sm font-medium text-gray-700"
              >

                Employee Name or Code

              </label>

              <input
                id="search"
                name="search"
                type="text"
                defaultValue={search}
                placeholder="Enter employee name or code"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-800 outline-none focus:border-blue-500"
              />

            </div>


            {/* Work date filter */}

            <div>

              <label
                htmlFor="date"
                className="mb-2 block text-sm font-medium text-gray-700"
              >

                Work Date

              </label>

              <input
                id="date"
                name="date"
                type="date"
                defaultValue={workDate}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-800 outline-none focus:border-blue-500"
              />

            </div>


            {/* Search and Reset buttons */}

            <div className="flex gap-2">

              <button
                type="submit"
                className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >

                <Search size={18} />

                Search

              </button>


              <Link
                href="/admin/breaks"
                className="rounded-lg border border-gray-300 px-4 py-3 text-center text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
              >

                Reset

              </Link>

            </div>

          </form>

        </div>


        {/* Employee break records table */}

        <BreakTable
          records={records}
          showEmployee={true}
        />


        {/* Additional information */}

        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">

          <h3 className="font-semibold text-blue-800">

            Important Information

          </h3>

          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-blue-700">

            <li>

              HR can monitor employee break records
              from this page.

            </li>

            <li>

              Ongoing breaks are identified by the
              On Break status.

            </li>

            <li>

              Summary cards display company-wide
              statistics, regardless of search filters.

            </li>

            <li>

              Daily statistics are based on the
              attendance work date.

            </li>

            <li>

              Refresh the page to view updated
              ongoing break durations.

            </li>

          </ul>

        </div>

      </div>

    </DashboardLayout>

  );

}


// =============================================
// MAIN PAGE COMPONENT
// =============================================

export default function AdminBreakPage({
  searchParams,
}: BreakPageProps) {

  return (

    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gray-100">

          <p className="text-lg font-medium text-gray-600">

            Loading break records...

          </p>

        </div>
      }
    >

      <AdminBreakContent
        searchParams={searchParams}
      />

    </Suspense>

  );

}
