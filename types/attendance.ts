
export interface AttendanceRecord {
  id: number;
  employee_id: number;
  employee_code: string;
  full_name: string;
  work_date: string;
  login_time: string;
  logout_time: string | null;
  total_break_minutes: number;
  offline_minutes: number;
  worked_minutes: number;
  status: "On Time" | "Late";
}

export interface EmployeeAttendanceInfo {
  full_name: string;
  employee_code: string;
  currentAttendance: AttendanceRecord | null;
  recentAttendance: AttendanceRecord[];
}
