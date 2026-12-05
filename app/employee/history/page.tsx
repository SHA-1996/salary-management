
import { Suspense } from "react";

import {
  CalendarCheck,
  Clock,
  Coffee,
  LogOut,
  Timer,
  AlarmClock,
  History,
  Info,
} from "lucide-react";

import { requireRole } from "../../../lib/auth";

import {
  getWorkingHistory,
  getCurrentMonth,
} from "../../../lib/working-history";

import { formatDuration } from "../../../lib/format";

import DashboardLayout from "../../../components/DashboardLayout";
import DashboardCard from "../../../components/DashboardCard";
import WorkingHistoryFilter from "../../../components/WorkingHistoryFilter";
import WorkingHistoryTable from "../../../components/WorkingHistoryTable";
import WorkingHoursChart from "../../../components/WorkingHoursChart";


// =============================================
// PAGE PROPERTIES
// =============================================

interface WorkingHistoryPageProps {
  searchParams: Promise<{
    month?: string | string[];
  }>;
}


// =============================================
// WORKING HISTORY CONTENT
// =============================================

async function WorkingHistoryContent({
  searchParams,
}: WorkingHistoryPageProps) {


  // Verify employee authentication

  const user = await requireRole("employee");


  // Read selected month from URL

  const params = await searchParams;

  const currentMonth = getCurrentMonth();

  const selectedMonth =
    typeof params.month === "string"
      ? params.month
      : currentMonth;


  // Retrieve working history from backend

  const history = await getWorkingHistory(
    user.id,
    selectedMonth
  );


  // Retrieve monthly statistics

  const summary = history.summary;


  // Format selected month for display

  const monthLabel = new Date(
    `${history.selectedMonth}-01T00:00:00Z`
  ).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });


  return (

    <DashboardLayout
      title="Working History"
      email={user.email}
      role="employee"
    >

      <div className="space-y-6">


        {/* ================================= */}
        {/* 1. PAGE HEADING                   */}
        {/* ================================= */}

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

          <div className="flex items-center gap-3">

            <div className="rounded-lg bg-blue-100 p-3">

              <History
                size={26}
                className="text-blue-600"
              />

            </div>

            <div>

              <h1 className="text-2xl font-bold text-gray-800">

                Working History

              </h1>

              <p className="mt-1 text-sm text-gray-500">

                View and monitor your monthly
                attendance and working hours.

              </p>

            </div>

          </div>


          {/* Employee information */}

          <div className="mt-5 flex flex-wrap gap-6 border-t border-gray-100 pt-5">

            <div>

              <p className="text-sm text-gray-500">
                Employee Name
              </p>

              <p className="font-semibold text-gray-800">

                {history.employeeName}

              </p>

            </div>


            <div>

              <p className="text-sm text-gray-500">
                Employee Code
              </p>

              <p className="font-semibold text-gray-800">

                {history.employeeCode}

              </p>

            </div>


            <div>

              <p className="text-sm text-gray-500">
                Reporting Month
              </p>

              <p className="font-semibold text-gray-800">

                {monthLabel}

              </p>

            </div>

          </div>

        </div>


        {/* ================================= */}
        {/* 2. MONTH FILTER                   */}
        {/* ================================= */}

        <WorkingHistoryFilter
          key={history.selectedMonth}
          selectedMonth={history.selectedMonth}
          currentMonth={currentMonth}
        />


        {/* ================================= */}
        {/* 3. MONTHLY STATISTICS HEADING     */}
        {/* ================================= */}

        <div>

          <h2 className="text-xl font-semibold text-gray-800">

            Monthly Working Summary

          </h2>

          <p className="mt-1 text-sm text-gray-500">

            Attendance statistics for {monthLabel}.

          </p>

        </div>


        {/* ================================= */}
        {/* 4. MONTHLY STATISTICS CARDS       */}
        {/* ================================= */}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">


          {/* Total working days */}

          <DashboardCard

            title="Total Working Days"

            value={`${summary.totalWorkingDays} Days`}

            icon={CalendarCheck}

            color="blue"

          />


          {/* Total working hours */}

          <DashboardCard

            title="Total Working Hours"

            value={formatDuration(
              summary.totalWorkedMinutes
            )}

            icon={Clock}

            color="green"

          />


          {/* Total break duration */}

          <DashboardCard

            title="Total Break Duration"

            value={formatDuration(
              summary.totalBreakMinutes
            )}

            icon={Coffee}

            color="orange"

          />


          {/* Total offline duration */}

          <DashboardCard

            title="Total Offline Duration"

            value={formatDuration(
              summary.totalOfflineMinutes
            )}

            icon={LogOut}

            color="purple"

          />


          {/* Average daily working hours */}

          <DashboardCard

            title="Average Daily Hours"

            value={formatDuration(
              summary.averageWorkedMinutes
            )}

            icon={Timer}

            color="blue"

          />


          {/* Late attendance */}

          <DashboardCard

            title="Late Attendance"

            value={`${summary.lateDays} Days`}

            icon={AlarmClock}

            color="orange"

          />

        </div>


        {/* ================================= */}
        {/* 5. ATTENDANCE OVERVIEW            */}
        {/* ================================= */}

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

          <h2 className="mb-4 text-lg font-semibold text-gray-800">

            Attendance Overview

          </h2>


          <div className="grid grid-cols-2 gap-5 md:grid-cols-4">


            {/* Recorded days */}

            <div className="rounded-lg bg-gray-50 p-4">

              <p className="text-sm text-gray-500">

                Recorded Days

              </p>

              <p className="mt-2 text-2xl font-bold text-gray-800">

                {summary.totalWorkingDays}

              </p>

            </div>


            {/* Completed days */}

            <div className="rounded-lg bg-blue-50 p-4">

              <p className="text-sm text-blue-600">

                Completed Days

              </p>

              <p className="mt-2 text-2xl font-bold text-blue-700">

                {summary.completedDays}

              </p>

            </div>


            {/* On-time attendance */}

            <div className="rounded-lg bg-green-50 p-4">

              <p className="text-sm text-green-600">

                On Time

              </p>

              <p className="mt-2 text-2xl font-bold text-green-700">

                {summary.onTimeDays}

              </p>

            </div>


            {/* Late attendance */}

            <div className="rounded-lg bg-orange-50 p-4">

              <p className="text-sm text-orange-600">

                Late Days

              </p>

              <p className="mt-2 text-2xl font-bold text-orange-700">

                {summary.lateDays}

              </p>

            </div>

          </div>

        </div>


        {/* ================================= */}
        {/* 6. DAILY WORKING HOURS CHART      */}
        {/* ================================= */}

        <WorkingHoursChart
          dailyHours={history.dailyHours}
        />


        {/* ================================= */}
        {/* 7. WORKING HISTORY TABLE          */}
        {/* ================================= */}

        <WorkingHistoryTable
          records={history.records}
        />


        {/* ================================= */}
        {/* 8. INFORMATION MESSAGE           */}
        {/* ================================= */}

        <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">

          <Info
            size={20}
            className="mt-0.5 shrink-0 text-blue-600"
          />


          <div className="text-sm text-blue-800">

            <p className="mb-1 font-semibold">

              Working Hours Information

            </p>


            <p>

              Working hours are calculated by deducting
              recorded break duration and offline duration
              from the elapsed attendance time.

              Open attendance sessions display estimated
              working hours as of the latest page refresh.

              Average daily hours are calculated using
              completed attendance records only.

            </p>


            <p className="mt-2">

              Historical offline periods recorded before
              the offline tracking feature was introduced
              may not be included.

            </p>

          </div>

        </div>

      </div>

    </DashboardLayout>

  );

}


// =============================================
// MAIN PAGE WITH SUSPENSE
// =============================================

export default function WorkingHistoryPage({
  searchParams,
}: WorkingHistoryPageProps) {

  return (

    <Suspense

      fallback={

        <div className="flex min-h-screen items-center justify-center">

          <p className="text-gray-500">

            Loading working history...

          </p>

        </div>

      }

    >

      <WorkingHistoryContent
        searchParams={searchParams}
      />

    </Suspense>

  );

}
