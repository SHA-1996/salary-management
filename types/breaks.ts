export interface BreakRecord {

  id: number;

  attendance_id: number;

  employee_id: number;

  employee_code: string;

  full_name: string;

  work_date: string;

  start_time: string;

  end_time: string | null;

  duration_minutes: number;

}


export interface EmployeeBreakInfo {

  attendanceId: number | null;

  activeBreak: BreakRecord | null;

  totalBreakMinutes: number;

  completedBreaks: number;

  records: BreakRecord[];

}