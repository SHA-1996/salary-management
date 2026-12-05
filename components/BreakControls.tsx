
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import {
  Coffee,
  CircleStop,
  Monitor,
  Info,
} from "lucide-react";


// Define component properties

interface BreakControlsProps {
  attendanceId: number | null;
  hasActiveBreak: boolean;
}


// Break Controls Component

export default function BreakControls({
  attendanceId,
  hasActiveBreak,
}: BreakControlsProps) {

  const router = useRouter();

  // Define component states

  const [loading, setLoading] = useState(false);

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");

  const [isPending, startTransition] = useTransition();


  // Check attendance status

  const hasAttendance = attendanceId !== null;

  const busy = loading || isPending;


  // Handle Start Break and End Break

  async function handleBreak(
    action: "start" | "end"
  ) {

    setLoading(true);

    setMessage("");

    setError("");

    try {

      // Send request to the backend API

      const response = await fetch(
        `/api/breaks/${action}`,
        {
          method: "POST",
        }
      );


      // Convert API response into JSON

      const data = await response.json();


      // Check whether the request was successful

      if (!response.ok || !data.success) {

        setError(
          data.message || "Unable to complete request."
        );

        return;

      }


      // Display success message

      setMessage(data.message);


      // Refresh the page data

      startTransition(() => {

        router.refresh();

      });

    } catch (error) {

      console.error("Break request error:", error);

      setError(
        "Unable to connect to the server."
      );

    } finally {

      setLoading(false);

    }

  }


  // Display the user interface

  return (

    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

      {/* Section heading */}

      <h2 className="text-xl font-semibold text-gray-800">

        Break Controls

      </h2>

      <p className="mt-1 text-sm text-gray-500">

        Manage your break time during working hours.

      </p>


      {/* Current status */}

      <div className="mt-6 flex items-center justify-between rounded-lg bg-gray-50 p-4">

        <div>

          <p className="text-sm text-gray-500">

            Current Status

          </p>

          <p
            className={`mt-1 text-xl font-bold ${
              !hasAttendance
                ? "text-gray-500"
                : hasActiveBreak
                  ? "text-orange-600"
                  : "text-green-600"
            }`}
          >

            {!hasAttendance
              ? "No Active Attendance"
              : hasActiveBreak
                ? "On Break"
                : "Working"}

          </p>

        </div>

        {hasActiveBreak ? (

          <Coffee
            size={32}
            className="text-orange-600"
          />

        ) : (

          <Monitor
            size={32}
            className={
              hasAttendance
                ? "text-green-600"
                : "text-gray-400"
            }
          />

        )}

      </div>


      {/* Break control buttons */}

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">


        {/* Start Break Button */}

        <button
          type="button"
          onClick={() => handleBreak("start")}
          disabled={
            busy ||
            !hasAttendance ||
            hasActiveBreak
          }
          className="flex items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-3 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-400"
        >

          <Coffee size={20} />

          {busy ? "Please wait..." : "Start Break"}

        </button>


        {/* End Break Button */}

        <button
          type="button"
          onClick={() => handleBreak("end")}
          disabled={
            busy ||
            !hasAttendance ||
            !hasActiveBreak
          }
          className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-3 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-gray-400"
        >

          <CircleStop size={20} />

          {busy ? "Please wait..." : "End Break"}

        </button>

      </div>


      {/* Success message */}

      {message && (

        <div
          role="status"
          className="mt-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
        >

          {message}

        </div>

      )}


      {/* Error message */}

      {error && (

        <div
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >

          {error}

        </div>

      )}


      {/* Employee instructions */}

      <div className="mt-6 flex items-start gap-3 rounded-lg bg-blue-50 p-4 text-sm text-blue-700">

        <Info size={20} className="shrink-0" />

        <p>

          {!hasAttendance

            ? "Please log in to start an attendance session before recording a break."

            : hasActiveBreak

              ? "Your break is currently in progress. Click End Break when you return."

              : "You are currently working. Click Start Break when you need to take a break."}

        </p>

      </div>

    </div>

  );

}
