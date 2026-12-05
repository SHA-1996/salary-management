
import { Suspense } from "react";

import {
  Activity,
  Coffee,
  CheckCircle,
} from "lucide-react";

import { requireRole } from "../../../lib/auth";

import { getEmployeeBreakInfo } from "../../../lib/breaks";

import { formatDuration } from "../../../lib/format";

import DashboardLayout from "../../../components/DashboardLayout";

import DashboardCard from "../../../components/DashboardCard";

import BreakControls from "../../../components/BreakControls";

import BreakTable from "../../../components/BreakTable";


// =============================================
// EMPLOYEE BREAK TIME CONTENT
// =============================================

async function EmployeeBreakContent() {

  // Verify employee authentication

  const user = await requireRole("employee");


  // Retrieve employee break information

  const breakInfo = await getEmployeeBreakInfo(
    user.id
  );


  // Identify whether attendance is active

  const hasAttendance =
    breakInfo.attendanceId !== null;


  // Identify whether a break is active

  const hasActiveBreak =
    breakInfo.activeBreak !== null;


  // Identify current employee status

  const sessionStatus = !hasAttendance

    ? "Not Started"

    : hasActiveBreak

      ? "On Break"

      : "Working";


  // Display employee break time page

  return (

    <DashboardLayout
      title="Break Time Management"
      email={user.email}
      role="employee"
    >

      <div className="space-y-6">


        {/* Page introduction */}

        <div>

          <h1 className="text-2xl font-bold text-gray-800">

            Break Time Management

          </h1>

          <p className="mt-1 text-sm text-gray-500">

            Manage and monitor your daily break sessions.

          </p>

        </div>


        {/* Break summary cards */}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">


          {/* Session status */}

          <DashboardCard
            title="Session Status"
            value={sessionStatus}
            icon={Activity}
            color={
              !hasAttendance
                ? "blue"
                : hasActiveBreak
                  ? "orange"
                  : "green"
            }
          />


          {/* Total break duration */}

          <DashboardCard
            title="Total Break Time"
            value={formatDuration(
              breakInfo.totalBreakMinutes
            )}
            icon={Coffee}
            color="orange"
          />


          {/* Completed breaks */}

          <DashboardCard
            title="Completed Breaks"
            value={String(
              breakInfo.completedBreaks
            )}
            icon={CheckCircle}
            color="purple"
          />

        </div>


        {/* Start and End Break buttons */}

        <BreakControls
          attendanceId={breakInfo.attendanceId}
          hasActiveBreak={hasActiveBreak}
        />


        {/* Employee break history */}

        <BreakTable
          records={breakInfo.records}
        />


        {/* Additional information */}

        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">

          <h3 className="font-semibold text-blue-800">

            Important Information

          </h3>

          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-blue-700">

            <li>

              You must have an active attendance session
              before starting a break.

            </li>

            <li>

              Only one break can be active at a time.

            </li>

            <li>

              Remember to end your break when you return
              to work.

            </li>

            <li>

              Completed break durations are automatically
              added to your attendance record.

            </li>

            <li>

              The table displays breaks associated with
              your active attendance session.

            </li>

            <li>

              Refresh the page to update the duration
              of an ongoing break.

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

export default function EmployeeBreakPage() {

  return (

    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gray-100">

          <p className="text-lg font-medium text-gray-600">

            Loading break information...

          </p>

        </div>
      }
    >

      <EmployeeBreakContent />

    </Suspense>

  );

}
