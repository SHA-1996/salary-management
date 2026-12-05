
import type { AttendanceRecord } from "./attendance";


// =============================================
// 1. WORKING HISTORY RECORD
// =============================================

export type WorkingHistoryRecord = AttendanceRecord;


// =============================================
// 2. WORKING HISTORY FILTER
// =============================================

export interface WorkingHistoryFilter {

  month: string;

}


// =============================================
// 3. WORKING HISTORY SUMMARY
// =============================================

export interface WorkingHistorySummary {

  totalWorkingDays: number;

  completedDays: number;

  totalWorkedMinutes: number;

  totalBreakMinutes: number;

  totalOfflineMinutes: number;

  averageWorkedMinutes: number;

  onTimeDays: number;

  lateDays: number;

}


// =============================================
// 4. DAILY WORKING HOURS CHART
// =============================================

export interface DailyWorkingHours {

  date: string;

  workedMinutes: number;

  breakMinutes: number;

  offlineMinutes: number;

}


// =============================================
// 5. COMPLETE WORKING HISTORY DATA
// =============================================

export interface WorkingHistoryData {

  employeeName: string;

  employeeCode: string;

  selectedMonth: string;

  records: WorkingHistoryRecord[];

  summary: WorkingHistorySummary;

  dailyHours: DailyWorkingHours[];

}
