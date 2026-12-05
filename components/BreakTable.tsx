
import type { BreakRecord } from "../types/breaks";

import {
  formatDate,
  formatTime,
  formatDuration,
} from "../lib/format";


// Define component properties

interface BreakTableProps {
  records: BreakRecord[];
  showEmployee?: boolean;
}


// Break History Table Component

export default function BreakTable({
  records,
  showEmployee = false,
}: BreakTableProps) {

  return (

    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

      {/* Table heading */}

      <div className="border-b border-gray-200 p-5">

        <h2 className="text-xl font-semibold text-gray-800">

          Break History

        </h2>

        <p className="mt-1 text-sm text-gray-500">

          View recorded break sessions and durations.

        </p>

      </div>


      {/* Responsive table container */}

      <div className="overflow-x-auto">

        <table className="w-full whitespace-nowrap text-left text-sm">


          {/* Table headings */}

          <thead className="bg-gray-50 text-gray-600">

            <tr>

              {showEmployee && (

                <th className="px-5 py-4 font-semibold">

                  Employee

                </th>

              )}

              <th className="px-5 py-4 font-semibold">

                Work Date

              </th>

              <th className="px-5 py-4 font-semibold">

                Start Time

              </th>

              <th className="px-5 py-4 font-semibold">

                End Time

              </th>

              <th className="px-5 py-4 font-semibold">

                Duration

              </th>

              <th className="px-5 py-4 font-semibold">

                Status

              </th>

            </tr>

          </thead>


          {/* Table body */}

          <tbody className="divide-y divide-gray-200">


            {/* Check whether records are available */}

            {records.length === 0 ? (

              <tr>

                <td
                  colSpan={showEmployee ? 6 : 5}
                  className="px-5 py-10 text-center text-gray-500"
                >

                  No break records found.

                </td>

              </tr>

            ) : (

              records.map((record) => (

                <tr
                  key={record.id}
                  className="transition hover:bg-gray-50"
                >


                  {/* Employee details */}

                  {showEmployee && (

                    <td className="px-5 py-4">

                      <p className="font-semibold text-gray-800">

                        {record.full_name}

                      </p>

                      <p className="mt-1 text-xs text-gray-500">

                        {record.employee_code}

                      </p>

                    </td>

                  )}


                  {/* Work date */}

                  <td className="px-5 py-4 text-gray-700">

                    {formatDate(record.work_date)}

                  </td>


                  {/* Break start time */}

                  <td className="px-5 py-4 text-gray-700">

                    {formatTime(record.start_time)}

                    {record.start_time.slice(0, 10) !==
                      record.work_date && (

                      <p className="mt-1 text-xs text-gray-500">

                        {formatDate(
                          record.start_time.slice(0, 10)
                        )}

                      </p>

                    )}

                  </td>


                  {/* Break end time */}

                  <td className="px-5 py-4 text-gray-700">

                    {record.end_time ? (

                      <>

                        {formatTime(record.end_time)}

                        {record.end_time.slice(0, 10) !==
                          record.work_date && (

                          <p className="mt-1 text-xs text-gray-500">

                            {formatDate(
                              record.end_time.slice(0, 10)
                            )}

                          </p>

                        )}

                      </>

                    ) : (

                      <span className="font-medium text-orange-600">

                        In Progress

                      </span>

                    )}

                  </td>


                  {/* Break duration */}

                  <td className="px-5 py-4 font-medium text-gray-800">

                    {formatDuration(
                      record.duration_minutes
                    )}

                  </td>


                  {/* Break status */}

                  <td className="px-5 py-4">

                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        record.end_time
                          ? "bg-green-100 text-green-700"
                          : "bg-orange-100 text-orange-700"
                      }`}
                    >

                      {record.end_time
                        ? "Completed"
                        : "On Break"}

                    </span>

                  </td>

                </tr>

              ))

            )}

          </tbody>

        </table>

      </div>


      {/* Table footer */}

      <div className="border-t border-gray-200 bg-gray-50 px-5 py-4">

        <p className="text-sm text-gray-500">

          Showing {records.length} break{" "}
          {records.length === 1 ? "record" : "records"}

        </p>

      </div>

    </div>

  );

}
