
import Link from "next/link";

import {
  CalendarDays,
  Filter,
  RotateCcw,
} from "lucide-react";


// =============================================
// COMPONENT PROPERTIES
// =============================================

interface WorkingHistoryFilterProps {

  selectedMonth: string;

  currentMonth: string;

}


// =============================================
// WORKING HISTORY FILTER COMPONENT
// =============================================

export default function WorkingHistoryFilter({

  selectedMonth,

  currentMonth,

}: WorkingHistoryFilterProps) {

  return (

    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

      {/* Filter heading */}

      <div className="mb-4 flex items-center gap-2">

        <CalendarDays
          size={22}
          className="text-blue-600"
        />

        <h2 className="text-lg font-semibold text-gray-800">

          Filter Working History

        </h2>

      </div>


      {/* Filter description */}

      <p className="mb-5 text-sm text-gray-500">

        Select a month to view your attendance
        and working hours.

      </p>


      {/* Filter form */}

      <form

        action="/employee/history"

        method="GET"

        className="flex flex-col gap-4 sm:flex-row sm:items-end"

      >


        {/* Month selection */}

        <div className="w-full sm:w-64">

          <label

            htmlFor="month"

            className="mb-2 block text-sm font-medium text-gray-700"

          >

            Select Month

          </label>


          <input

            type="month"

            id="month"

            name="month"

            defaultValue={selectedMonth}

            max={currentMonth}

            required

            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"

          />

        </div>


        {/* Filter button */}

        <button

          type="submit"

          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-700"

        >

          <Filter size={18} />

          Filter

        </button>


        {/* Reset button */}

        <Link

          href="/employee/history"

          className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-2.5 font-medium text-gray-700 transition hover:bg-gray-100"

        >

          <RotateCcw size={18} />

          Reset

        </Link>

      </form>

    </div>

  );

}
