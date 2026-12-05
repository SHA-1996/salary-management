
import pool from "./mysql";

import type { RowDataPacket } from "mysql2";

import { getEmployeeAttendance } from "./attendance";

import type {
  WorkingHistoryRecord,
  WorkingHistorySummary,
  DailyWorkingHours,
  WorkingHistoryData,
} from "../types/working-history";


// =============================================
// DATABASE INTERFACE
// =============================================

interface EmployeeDetailsRow extends RowDataPacket {
  full_name: string;
  employee_code: string;
}


// =============================================
// 1. GET CURRENT MONTH
// =============================================

export function getCurrentMonth(): string {

  const sriLankaTime = new Date(
    Date.now() + 330 * 60 * 1000
  );

  return sriLankaTime
    .toISOString()
    .slice(0, 7);

}


// =============================================
// 2. VALIDATE SELECTED MONTH
// =============================================

export function validateMonth(
  month: string
): string {

  const validMonth =
    /^\d{4}-(0[1-9]|1[0-2])$/;

  if (!validMonth.test(month)) {
    return getCurrentMonth();
  }

  if (month > getCurrentMonth()) {
    return getCurrentMonth();
  }

  return month;

}


// =============================================
// 3. GET MONTHLY ATTENDANCE RECORDS
// =============================================

export async function getMonthlyAttendance(
  userId: number,
  month: string
): Promise<WorkingHistoryRecord[]> {

  const selectedMonth = validateMonth(month);

  const records =
    await getEmployeeAttendance(userId);

  const monthlyRecords = records.filter(
    (record) =>
      record.work_date.startsWith(
        selectedMonth + "-"
      )
  );

  return monthlyRecords;

}


// =============================================
// 4. CALCULATE MONTHLY STATISTICS
// =============================================

export function calculateWorkingHistorySummary(
  records: WorkingHistoryRecord[]
): WorkingHistorySummary {

  // Count all recorded attendance days

  const totalWorkingDays = records.length;


  // Identify completed attendance days

  const completedRecords = records.filter(
    (record) => record.logout_time !== null
  );

  const completedDays = completedRecords.length;


  // Calculate total working minutes

  const totalWorkedMinutes = records.reduce(
    (total, record) =>
      total + Number(record.worked_minutes || 0),
    0
  );


  // Calculate total break minutes

  const totalBreakMinutes = records.reduce(
    (total, record) =>
      total + Number(record.total_break_minutes || 0),
    0
  );


  // Calculate total offline minutes

  const totalOfflineMinutes = records.reduce(
    (total, record) =>
      total + Number(record.offline_minutes || 0),
    0
  );


  // Calculate completed working minutes

  const completedWorkedMinutes =
    completedRecords.reduce(
      (total, record) =>
        total + Number(record.worked_minutes || 0),
      0
    );


  // Calculate average daily working minutes

  const averageWorkedMinutes =
    completedDays > 0
      ? Math.round(
          completedWorkedMinutes / completedDays
        )
      : 0;


  // Count on-time attendance days

  const onTimeDays = records.filter(
    (record) => record.status === "On Time"
  ).length;


  // Count late attendance days

  const lateDays = records.filter(
    (record) => record.status === "Late"
  ).length;


  // Return calculated statistics

  return {

    totalWorkingDays,

    completedDays,

    totalWorkedMinutes,

    totalBreakMinutes,

    totalOfflineMinutes,

    averageWorkedMinutes,

    onTimeDays,

    lateDays,

  };

}


// =============================================
// 5. PREPARE DAILY WORKING HOURS CHART
// =============================================

export function prepareDailyWorkingHours(
  records: WorkingHistoryRecord[]
): DailyWorkingHours[] {

  const dailyHours = records.map(
    (record) => ({

      date: record.work_date,

      workedMinutes:
        Number(record.worked_minutes || 0),

      breakMinutes:
        Number(record.total_break_minutes || 0),

      offlineMinutes:
        Number(record.offline_minutes || 0),

    })
  );


  // Sort from oldest date to newest date

  dailyHours.sort(
    (a, b) => a.date.localeCompare(b.date)
  );


  return dailyHours;

}


// =============================================
// 6. GET COMPLETE WORKING HISTORY DATA
// =============================================

export async function getWorkingHistory(
  userId: number,
  month: string = getCurrentMonth()
): Promise<WorkingHistoryData> {

  const selectedMonth = validateMonth(month);


  // Retrieve active employee details

  const [employees] =
    await pool.execute<EmployeeDetailsRow[]>(
      `SELECT
        full_name,
        employee_code

       FROM employees

       WHERE user_id = ?
       AND status = 'Active'`,

      [userId]
    );


  // Check whether employee exists

  if (employees.length === 0) {

    throw new Error(
      "Active employee not found."
    );

  }


  // Retrieve monthly attendance records

  const records = await getMonthlyAttendance(
    userId,
    selectedMonth
  );


  // Calculate monthly statistics

  const summary =
    calculateWorkingHistorySummary(records);


  // Prepare chart information

  const dailyHours =
    prepareDailyWorkingHours(records);


  // Return complete working history data

  return {

    employeeName:
      employees[0].full_name,

    employeeCode:
      employees[0].employee_code,

    selectedMonth,

    records,

    summary,

    dailyHours,

  };

}
