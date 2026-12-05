
import { History } from "lucide-react";

import type {
  WorkingHistoryRecord,
} from "../types/working-history";

import {
  formatDate,
  formatTime,
  formatDuration,
} from "../lib/format";


// =============================================
// COMPONENT PROPERTIES
// =============================================

interface WorkingHistoryTableProps {
  records: WorkingHistoryRecord[];
}


// =============================================
// WORKING HISTORY TABLE
// =============================================

export default function WorkingHistoryTable({
  records,
}: WorkingHistoryTableProps) {

  return (

    <div className="rounded-xl border border-gray-200 bg-white shadow-sm">

      {/* Table heading */}

      <div className="border-b border-gray-200 p-5">

        <div className="flex items-center gap-2">

          <History
            size={22}
            className="text-blue-600"
          />

          <h2 className="text-lg font-semibold text-gray-800">
            Working History Records
          </h2>

        </div>

        <p className="mt-2 text-sm text-gray-500">

          Total records: {records.length}

        </p>

      </div>


      {/* Check whether records exist */}

      {records.length === 0 ? (

        <div className="p-12 text-center">

          <History
            size={48}
            className="mx-auto mb-4 text-gray-300"
          />

          <h3 className="font-semibold text-gray-700">
            No Working History Found
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            No attendance records are available
            for the selected month.
          </p>

        </div>

      ) : (

        <div className="overflow-x-auto">

          <table className="w-full whitespace-nowrap text-left text-sm">

            {/* Table headings */}

            <thead className="bg-gray-50 text-gray-600">

              <tr>

                <th className="px-5 py-4">
                  Work Date
                </th>

                <th className="px-5 py-4">
                  Login Time
                </th>

                <th className="px-5 py-4">
                  Logout Time
                </th>

                <th className="px-5 py-4">
                  Break Duration
                </th>

                <th className="px-5 py-4">
                  Offline Duration
                </th>

                <th className="px-5 py-4">
                  Working Hours
                </th>

                <th className="px-5 py-4">
                  Attendance Status
                </th>

                <th className="px-5 py-4">
                  Session Status
                </th>

              </tr>

            </thead>


            {/* Table records */}

            <tbody className="divide-y divide-gray-100">

              {records.map((record) => (

                <tr
                  key={record.id}
                  className="transition hover:bg-gray-50"
                >

                  {/* Working date */}

                  <td className="px-5 py-4 font-medium text-gray-800">

                    {formatDate(record.work_date)}

                  </td>


                  {/* Login time */}

                  <td className="px-5 py-4 text-gray-600">

                    {formatTime(record.login_time)}

                  </td>


                  {/* Logout time */}

                  <td className="px-5 py-4 text-gray-600">

                    {record.logout_time ? (

                      <div>

                        {formatTime(record.logout_time)}

                        {record.logout_time.slice(0, 10)
                          !== record.work_date && (

                          <p className="mt-1 text-xs text-gray-400">

                            {formatDate(
                              record.logout_time.slice(0, 10)
                            )}

                          </p>

                        )}

                      </div>

                    ) : (

                      <span className="font-medium text-blue-600">
                        In Progress
                      </span>

                    )}

                  </td>


                  {/* Break duration */}

                  <td className="px-5 py-4 font-medium text-orange-600">

                    {formatDuration(
                      record.total_break_minutes
                    )}

                  </td>


                  {/* Offline duration */}

                  <td className="px-5 py-4 font-medium text-purple-600">

                    {formatDuration(
                      record.offline_minutes
                    )}

                  </td>


                  {/* Working hours */}

                  <td className="px-5 py-4 font-semibold text-green-600">

                    {formatDuration(
                      record.worked_minutes
                    )}

                  </td>


                  {/* Attendance status */}

                  <td className="px-5 py-4">

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        record.status === "On Time"
                          ? "bg-green-100 text-green-700"
                          : "bg-orange-100 text-orange-700"
                      }`}
                    >

                      {record.status}

                    </span>

                  </td>


                  {/* Session status */}

                  <td className="px-5 py-4">

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        record.logout_time
                          ? "bg-gray-100 text-gray-700"
                          : "bg-blue-100 text-blue-700"
                      }`}
                    >

                      {record.logout_time
                        ? "Completed"
                        : "In Progress"}

                    </span>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      )}

    </div>

  );

}
