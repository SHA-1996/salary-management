import type {
  AttendanceRecord,
} from "../types/attendance";

import {
  formatDate,
  formatTime,
  formatDuration,
} from "../lib/format";

interface AttendanceTableProps {
  records: AttendanceRecord[];
  showEmployee?: boolean;
}

export default function AttendanceTable({
  records,
  showEmployee = false,
}: AttendanceTableProps) {

  return (

    <div className="overflow-x-auto">

      <table className="w-full text-sm text-left whitespace-nowrap">

        <thead className="bg-slate-100 text-gray-600">

          <tr>

            {showEmployee && (
              <th className="p-4">Employee</th>
            )}

            <th className="p-4">Work Date</th>
            <th className="p-4">Login Time</th>
            <th className="p-4">Logout Time</th>
            <th className="p-4">Break Duration</th>
            <th className="p-4">Worked Hours</th>
            <th className="p-4">Status</th>

          </tr>

        </thead>

        <tbody>

          {records.length === 0 ? (

            <tr>

              <td
                colSpan={showEmployee ? 7 : 6}
                className="p-10 text-center text-gray-500"
              >
                No attendance records found.
              </td>

            </tr>

          ) : (

            records.map((record) => (

              <tr
                key={record.id}
                className="border-b border-gray-200 hover:bg-slate-50"
              >

                {showEmployee && (

                  <td className="p-4">

                    <p className="font-semibold text-blue-950">
                      {record.full_name}
                    </p>

                    <p className="text-xs text-gray-500">
                      {record.employee_code}
                    </p>

                  </td>

                )}

                <td className="p-4">
                  {formatDate(record.work_date)}
                </td>

                <td className="p-4">
                  {formatTime(record.login_time)}
                </td>

                <td className="p-4">

                  {record.logout_time ? (

                    <>
                      {formatTime(record.logout_time)}

                      {record.logout_time.slice(0, 10) !==
                        record.work_date && (

                        <span className="block text-xs text-gray-500">
                          {formatDate(
                            record.logout_time.slice(0, 10)
                          )}
                        </span>

                      )}
                    </>

                  ) : (

                    <span className="text-blue-600 font-medium">
                      In Progress
                    </span>

                  )}

                </td>

                <td className="p-4">
                  {formatDuration(record.total_break_minutes)}
                </td>

                <td className="p-4 font-semibold">
                  {formatDuration(record.worked_minutes)}
                </td>

                <td className="p-4">

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      record.status === "On Time"
                        ? "bg-green-100 text-green-700"
                        : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {record.status}
                  </span>

                </td>

              </tr>

            ))

          )}

        </tbody>

      </table>

    </div>

  );
}