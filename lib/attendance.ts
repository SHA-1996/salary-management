import pool from "./mysql";
import type { RowDataPacket } from "mysql2";

import type {
  AttendanceRecord,
  EmployeeAttendanceInfo,
} from "../types/attendance";

interface EmployeeRow extends RowDataPacket {
  id: number;
  status: string;
}

interface AttendanceRow extends RowDataPacket {
  id: number;
}

// Automatically record employee login

export async function recordLogin(userId: number) {

  const connection = await pool.getConnection();

  try {

    await connection.beginTransaction();

    const [employees] =
      await connection.execute<EmployeeRow[]>(
        `SELECT id, status
         FROM employees
         WHERE user_id = ?
         FOR UPDATE`,
        [userId]
      );

    if (
      employees.length === 0 ||
      employees[0].status !== "Active"
    ) {
      throw new Error("Active employee not found");
    }

    const employeeId = employees[0].id;

    // Check for an unfinished attendance record

    const [openRecords] =
      await connection.execute<AttendanceRow[]>(
        `SELECT id
         FROM attendance
         WHERE employee_id = ?
         AND logout_time IS NULL
         LIMIT 1`,
        [employeeId]
      );

    if (openRecords.length > 0) {

      await connection.commit();
      return;

    }

    // Create or reopen today's attendance record

    await connection.execute(
      `INSERT INTO attendance (
        employee_id,
        work_date,
        login_time,
        total_break_minutes,
        worked_minutes,
        status
      )
      SELECT
        ?,
        DATE(local_time),
        local_time,
        0,
        0,
        CASE
          WHEN TIME(local_time) <= '08:00:00'
          THEN 'On Time'
          ELSE 'Late'
        END
      FROM (
        SELECT DATE_ADD(
          UTC_TIMESTAMP(),
          INTERVAL 330 MINUTE
        ) AS local_time
      ) AS current_time_sl

      ON DUPLICATE KEY UPDATE
        logout_time = NULL,
        worked_minutes = 0`,
      [employeeId]
    );

    await connection.commit();

  } catch (error) {

    await connection.rollback();
    throw error;

  } finally {

    connection.release();

  }
}


// Automatically record employee logout

export async function recordLogout(userId: number) {

  const connection = await pool.getConnection();

  try {

    await connection.beginTransaction();

    const [employees] =
      await connection.execute<EmployeeRow[]>(
        `SELECT id, status
         FROM employees
         WHERE user_id = ?
         FOR UPDATE`,
        [userId]
      );

    if (employees.length === 0) {

      await connection.commit();
      return;

    }

    const employeeId = employees[0].id;

    await connection.execute(
      `UPDATE attendance
       SET
         logout_time = DATE_ADD(
           UTC_TIMESTAMP(),
           INTERVAL 330 MINUTE
         ),

         worked_minutes = GREATEST(
           0,
           TIMESTAMPDIFF(
             MINUTE,
             login_time,
             logout_time
           ) - COALESCE(total_break_minutes, 0)
         )

       WHERE employee_id = ?
       AND logout_time IS NULL`,
      [employeeId]
    );

    await connection.commit();

  } catch (error) {

    await connection.rollback();
    throw error;

  } finally {

    connection.release();

  }
}

type AttendanceDataRow = RowDataPacket & AttendanceRecord;

interface EmployeeDetailsRow extends RowDataPacket {
  full_name: string;
  employee_code: string;
}


// Retrieve attendance records of an employee

export async function getEmployeeAttendance(
  userId: number
): Promise<AttendanceRecord[]> {

  const [records] =
    await pool.execute<AttendanceDataRow[]>(
      `SELECT
        a.id,
        a.employee_id,
        e.employee_code,
        e.full_name,

        DATE_FORMAT(
          a.work_date, '%Y-%m-%d'
        ) AS work_date,

        DATE_FORMAT(
          a.login_time, '%Y-%m-%d %H:%i:%s'
        ) AS login_time,

        DATE_FORMAT(
          a.logout_time, '%Y-%m-%d %H:%i:%s'
        ) AS logout_time,

        COALESCE(
          a.total_break_minutes, 0
        ) AS total_break_minutes,

        CASE
          WHEN a.logout_time IS NULL THEN
            GREATEST(
              0,
              TIMESTAMPDIFF(
                MINUTE,
                a.login_time,
                DATE_ADD(
                  UTC_TIMESTAMP(),
                  INTERVAL 330 MINUTE
                )
              ) - COALESCE(a.total_break_minutes, 0)
            )
          ELSE COALESCE(a.worked_minutes, 0)
        END AS worked_minutes,

        a.status

       FROM attendance a

       INNER JOIN employees e
       ON a.employee_id = e.id

       WHERE e.user_id = ?
       AND e.status = 'Active'

       ORDER BY a.work_date DESC, a.id DESC`,
      [userId]
    );

  return records;
}


// Retrieve employee dashboard information

export async function getEmployeeAttendanceInfo(
  userId: number
): Promise<EmployeeAttendanceInfo> {

  const [employees] =
    await pool.execute<EmployeeDetailsRow[]>(
      `SELECT full_name, employee_code
       FROM employees
       WHERE user_id = ?
       AND status = 'Active'`,
      [userId]
    );

  if (employees.length === 0) {
    throw new Error("Employee not found");
  }

  const records = await getEmployeeAttendance(userId);

  const today = new Date(
    Date.now() + 330 * 60 * 1000
  ).toISOString().slice(0, 10);

  const currentAttendance =
    records.find(
      (record) => record.logout_time === null
    ) ||

    records.find(
      (record) => record.work_date === today
    ) ||

    null;

  return {
    full_name: employees[0].full_name,
    employee_code: employees[0].employee_code,
    currentAttendance,
    recentAttendance: records.slice(0, 5),
  };
}

// Retrieve all employee attendance records for HR Admin

export async function getAdminAttendance(
  search: string = "",
  workDate: string = ""
): Promise<AttendanceRecord[]> {

  const [records] =
    await pool.execute<AttendanceDataRow[]>(
      `SELECT
        a.id,
        a.employee_id,
        e.employee_code,
        e.full_name,

        DATE_FORMAT(
          a.work_date, '%Y-%m-%d'
        ) AS work_date,

        DATE_FORMAT(
          a.login_time, '%Y-%m-%d %H:%i:%s'
        ) AS login_time,

        DATE_FORMAT(
          a.logout_time, '%Y-%m-%d %H:%i:%s'
        ) AS logout_time,

        COALESCE(
          a.total_break_minutes, 0
        ) AS total_break_minutes,

        CASE
          WHEN a.logout_time IS NULL THEN
            GREATEST(
              0,
              TIMESTAMPDIFF(
                MINUTE,
                a.login_time,
                DATE_ADD(
                  UTC_TIMESTAMP(),
                  INTERVAL 330 MINUTE
                )
              ) - COALESCE(a.total_break_minutes, 0)
            )
          ELSE COALESCE(a.worked_minutes, 0)
        END AS worked_minutes,

        a.status

       FROM attendance a

       INNER JOIN employees e
       ON a.employee_id = e.id

       WHERE
         (
           ? = ''
           OR e.full_name LIKE CONCAT('%', ?, '%')
           OR e.employee_code LIKE CONCAT('%', ?, '%')
         )

         AND
         (
           ? = ''
           OR DATE_FORMAT(a.work_date, '%Y-%m-%d') = ?
         )

       ORDER BY a.work_date DESC, a.login_time DESC`,

      [
        search,
        search,
        search,
        workDate,
        workDate,
      ]
    );

  return records;
}

// Define the HR attendance statistics structure

interface AdminAttendanceStatsRow extends RowDataPacket {
  active_employees: number;
  attended_today: number;
  currently_working: number;
  late_today: number;
}


// Retrieve attendance statistics for HR Admin

export async function getAdminAttendanceStats() {

  const [rows] =
    await pool.execute<AdminAttendanceStatsRow[]>(
      `SELECT

        (
          SELECT COUNT(*)
          FROM employees
          WHERE status = 'Active'
        ) AS active_employees,

        (
          SELECT COUNT(DISTINCT employee_id)
          FROM attendance
          WHERE work_date = DATE(
            DATE_ADD(
              UTC_TIMESTAMP(),
              INTERVAL 330 MINUTE
            )
          )
        ) AS attended_today,

        (
          SELECT COUNT(DISTINCT a.employee_id)
          FROM attendance a
          INNER JOIN employees e
          ON a.employee_id = e.id
          WHERE a.logout_time IS NULL
          AND e.status = 'Active'
        ) AS currently_working,

        (
          SELECT COUNT(DISTINCT employee_id)
          FROM attendance
          WHERE status = 'Late'
          AND work_date = DATE(
            DATE_ADD(
              UTC_TIMESTAMP(),
              INTERVAL 330 MINUTE
            )
          )
        ) AS late_today`
    );

  const stats = rows[0];

  return {
    activeEmployees: Number(stats.active_employees),
    attendedToday: Number(stats.attended_today),
    currentlyWorking: Number(stats.currently_working),
    lateToday: Number(stats.late_today),
  };
}