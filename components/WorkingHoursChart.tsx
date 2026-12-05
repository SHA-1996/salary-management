
import { BarChart3 } from "lucide-react";

import type {
  DailyWorkingHours,
} from "../types/working-history";

import {
  formatDate,
  formatDuration,
} from "../lib/format";


// =============================================
// COMPONENT PROPERTIES
// =============================================

interface WorkingHoursChartProps {
  dailyHours: DailyWorkingHours[];
}


// =============================================
// WORKING HOURS CHART COMPONENT
// =============================================

export default function WorkingHoursChart({
  dailyHours,
}: WorkingHoursChartProps) {

  // Daily working target: 8 hours

  const targetMinutes = 480;


  // Calculate maximum chart value

  const maxMinutes = Math.max(
    targetMinutes,

    ...dailyHours.map((record) =>
      Math.max(
        record.workedMinutes,
        record.breakMinutes,
        record.offlineMinutes
      )
    )
  );


  // Round maximum value to a multiple of 4 hours

  const chartMax =
    Math.ceil(maxMinutes / 240) * 240;


  // Calculate bar height percentage

  function getBarHeight(minutes: number) {

    return Math.max(
      0,
      Math.min(
        100,
        (minutes / chartMax) * 100
      )
    );

  }


  // Calculate chart totals

  const totalWorked = dailyHours.reduce(
    (total, record) =>
      total + record.workedMinutes,
    0
  );

  const totalBreak = dailyHours.reduce(
    (total, record) =>
      total + record.breakMinutes,
    0
  );

  const totalOffline = dailyHours.reduce(
    (total, record) =>
      total + record.offlineMinutes,
    0
  );


  return (

    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">


      {/* Chart heading */}

      <div className="mb-2 flex items-center gap-2">

        <BarChart3
          size={24}
          className="text-blue-600"
        />

        <h2 className="text-lg font-semibold text-gray-800">

          Daily Working Hours

        </h2>

      </div>


      <p className="mb-6 text-sm text-gray-500">

        Monitor your daily working hours,
        break duration and offline duration.

      </p>


      {/* Check whether chart data exists */}

      {dailyHours.length === 0 ? (

        <div className="py-12 text-center">

          <BarChart3
            size={48}
            className="mx-auto mb-4 text-gray-300"
          />

          <h3 className="font-semibold text-gray-700">

            No Chart Data Available

          </h3>

          <p className="mt-2 text-sm text-gray-500">

            No attendance records are available
            for the selected month.

          </p>

        </div>

      ) : (

        <>


          {/* Chart legend */}

          <div className="mb-6 flex flex-wrap gap-5 text-sm text-gray-600">

            <div className="flex items-center gap-2">

              <div className="h-3 w-3 rounded bg-blue-600" />

              Working Hours

            </div>


            <div className="flex items-center gap-2">

              <div className="h-3 w-3 rounded bg-amber-500" />

              Break Duration

            </div>


            <div className="flex items-center gap-2">

              <div className="h-3 w-3 rounded bg-purple-600" />

              Offline Duration

            </div>


            <div className="flex items-center gap-2">

              <div className="w-5 border-t-2 border-dashed border-green-500" />

              8 Hour Target

            </div>

          </div>


          {/* Scrollable chart container */}

          <div className="overflow-x-auto pb-4">

            <div
              className="flex gap-3"
              style={{
                minWidth: Math.max(
                  500,
                  dailyHours.length * 65 + 55
                ),
              }}
            >


              {/* Y-axis labels */}

              <div className="relative h-64 w-12 shrink-0">

                {[1, 0.75, 0.5, 0.25, 0].map(
                  (ratio) => (

                    <span

                      key={ratio}

                      className="absolute right-0 translate-y-1/2 text-xs text-gray-500"

                      style={{
                        bottom: `${ratio * 100}%`,
                      }}

                    >

                      {Math.round(
                        (chartMax * ratio) / 60
                      )}h

                    </span>

                  )
                )}

              </div>


              {/* Chart area */}

              <div className="min-w-0 flex-1">


                <div className="relative h-64 border-b border-gray-300">


                  {/* Horizontal grid lines */}

                  {[0.25, 0.5, 0.75, 1].map(
                    (ratio) => (

                      <div

                        key={ratio}

                        className="pointer-events-none absolute w-full border-t border-gray-200"

                        style={{
                          bottom: `${ratio * 100}%`,
                        }}

                      />

                    )
                  )}


                  {/* Daily target line */}

                  <div

                    className="pointer-events-none absolute z-10 w-full border-t-2 border-dashed border-green-500"

                    style={{
                      bottom: `${getBarHeight(
                        targetMinutes
                      )}%`,
                    }}

                  />


                  {/* Daily bars */}

                  <div className="relative flex h-full items-end justify-around">


                    {dailyHours.map((record) => (

                      <div

                        key={record.date}

                        className="flex h-full flex-1 items-end justify-center gap-1"

                      >


                        {/* Working hours bar */}

                        <div

                          className="w-3 rounded-t bg-blue-600 sm:w-4"

                          style={{
                            height: `${getBarHeight(
                              record.workedMinutes
                            )}%`,
                          }}

                          title={`Working: ${formatDuration(
                            record.workedMinutes
                          )}`}

                        />


                        {/* Break duration bar */}

                        <div

                          className="w-3 rounded-t bg-amber-500 sm:w-4"

                          style={{
                            height: `${getBarHeight(
                              record.breakMinutes
                            )}%`,
                          }}

                          title={`Break: ${formatDuration(
                            record.breakMinutes
                          )}`}

                        />


                        {/* Offline duration bar */}

                        <div

                          className="w-3 rounded-t bg-purple-600 sm:w-4"

                          style={{
                            height: `${getBarHeight(
                              record.offlineMinutes
                            )}%`,
                          }}

                          title={`Offline: ${formatDuration(
                            record.offlineMinutes
                          )}`}

                        />

                      </div>

                    ))}

                  </div>

                </div>


                {/* X-axis date labels */}

                <div className="mt-3 flex justify-around">

                  {dailyHours.map((record) => (

                    <div

                      key={record.date}

                      className="flex-1 text-center text-xs text-gray-500"

                      title={formatDate(record.date)}

                    >

                      {record.date.slice(8, 10)}/
                      {record.date.slice(5, 7)}

                    </div>

                  ))}

                </div>

              </div>

            </div>

          </div>


          {/* Chart summary */}

          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-gray-200 pt-6 sm:grid-cols-3">


            <div className="rounded-lg bg-blue-50 p-4">

              <p className="text-sm text-blue-600">

                Total Working Hours

              </p>

              <p className="mt-2 text-xl font-bold text-blue-700">

                {formatDuration(totalWorked)}

              </p>

            </div>


            <div className="rounded-lg bg-amber-50 p-4">

              <p className="text-sm text-amber-600">

                Total Break Duration

              </p>

              <p className="mt-2 text-xl font-bold text-amber-700">

                {formatDuration(totalBreak)}

              </p>

            </div>


            <div className="rounded-lg bg-purple-50 p-4">

              <p className="text-sm text-purple-600">

                Total Offline Duration

              </p>

              <p className="mt-2 text-xl font-bold text-purple-700">

                {formatDuration(totalOffline)}

              </p>

            </div>

          </div>


          {/* Information message */}

          <p className="mt-4 text-xs text-gray-500">

            Hover over a bar to view its duration.
            Scroll horizontally to view additional dates.
            Open attendance sessions show estimated durations
            as of the latest page refresh.

          </p>

        </>

      )}

    </div>

  );

}
