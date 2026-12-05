
import pool from "./mysql";

import type { RowDataPacket } from "mysql2";

import type {
  BreakRecord,
  EmployeeBreakInfo,
} from "../types/breaks";


// =============================================
// DATABASE INTERFACES
// =============================================

interface EmployeeRow extends RowDataPacket {
  id: number;
  status: string;
}

interface AttendanceRow extends RowDataPacket {
  id: number;
}

interface BreakRow extends RowDataPacket {
  id: number;
}

type BreakDataRow = RowDataPacket & BreakRecord;

interface AdminBreakStatsRow extends RowDataPacket {
  employees_on_break: number;
  total_breaks_today: number;
  completed_breaks_today: number;
  total_break_minutes_today: number;
}


// =============================================
// CUSTOM BREAK ERROR
// =============================================

export class BreakError extends Error {

  constructor(message: string) {

    super(message);

    this.name = "BreakError";

  }

}


// =============================================
// 1. START EMPLOYEE BREAK
// =============================================

export async function startBreak(userId: number) {

  const connection = await pool.getConnection();

  try {

    await connection.beginTransaction();


    // Identify active employee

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

      throw new BreakError(
        "Active employee not found."
      );

    }

    const employeeId = employees[0].id;


    // Find active attendance

    const [attendance] =
      await connection.execute<AttendanceRow[]>(
        `SELECT id
         FROM attendance
         WHERE employee_id = ?
         AND logout_time IS NULL
         ORDER BY id DESC
         LIMIT 1
         FOR UPDATE`,
        [employeeId]
      );

    if (attendance.length === 0) {

      throw new BreakError(
        "No active attendance session found."
      );

    }

    const attendanceId = attendance[0].id;


    // Prevent duplicate active breaks

    const [activeBreaks] =
      await connection.execute<BreakRow[]>(
        `SELECT id
         FROM breaks
         WHERE attendance_id = ?
         AND end_time IS NULL
         LIMIT 1
         FOR UPDATE`,
        [attendanceId]
      );

    if (activeBreaks.length > 0) {

      throw new BreakError(
        "You already have an active break."
      );

    }


    // Insert new break record

    await connection.execute(
      `INSERT INTO breaks (
        attendance_id,
        start_time,
        duration_minutes
      )
      VALUES (
        ?,
        DATE_ADD(
          UTC_TIMESTAMP(),
          INTERVAL 330 MINUTE
        ),
        0
      )`,
      [attendanceId]
    );

    await connection.commit();

    return {
      success: true,
      message: "Break started successfully.",
    };

  } catch (error) {

    await connection.rollback();

    throw error;

  } finally {

    connection.release();

  }

}


// =============================================
// 2. END EMPLOYEE BREAK
// =============================================

export async function endBreak(userId: number) {

  const connection = await pool.getConnection();

  try {

    await connection.beginTransaction();


    // Identify active employee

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

      throw new BreakError(
        "Active employee not found."
      );

    }

    const employeeId = employees[0].id;


    // Find active attendance

    const [attendance] =
      await connection.execute<AttendanceRow[]>(
        `SELECT id
         FROM attendance
         WHERE employee_id = ?
         AND logout_time IS NULL
         ORDER BY id DESC
         LIMIT 1
         FOR UPDATE`,
        [employeeId]
      );

    if (attendance.length === 0) {

      throw new BreakError(
        "No active attendance session found."
      );

    }

    const attendanceId = attendance[0].id;


    // Find unfinished break

    const [activeBreaks] =
      await connection.execute<BreakRow[]>(
        `SELECT id
         FROM breaks
         WHERE attendance_id = ?
         AND end_time IS NULL
         LIMIT 1
         FOR UPDATE`,
        [attendanceId]
      );

    if (activeBreaks.length === 0) {

      throw new BreakError(
        "No active break found."
      );

    }

    const breakId = activeBreaks[0].id;


    // Record break ending time and duration

    await connection.execute(
      `UPDATE breaks

       SET end_time = DATE_ADD(
         UTC_TIMESTAMP(),
         INTERVAL 330 MINUTE
       ),

       duration_minutes = GREATEST(
         0,
         TIMESTAMPDIFF(
           MINUTE,
           start_time,
           end_time
         )
       )

       WHERE id = ?`,
      [breakId]
    );


    // Update attendance break total

    await connection.execute(
      `UPDATE attendance

       SET total_break_minutes = (
         SELECT COALESCE(
           SUM(duration_minutes),
           0
         )

         FROM breaks

         WHERE attendance_id = ?
         AND end_time IS NOT NULL
       )

       WHERE id = ?`,
      [attendanceId, attendanceId]
    );

    await connection.commit();

    return {
      success: true,
      message: "Break ended successfully.",
    };

  } catch (error) {

    await connection.rollback();

    throw error;

  } finally {

    connection.release();

  }

}


// =============================================
// 3. GET EMPLOYEE BREAK INFORMATION
// =============================================

export async function getEmployeeBreakInfo(
  userId: number
): Promise<EmployeeBreakInfo> {

  const [attendance] =
    await pool.execute<AttendanceRow[]>(
      `SELECT a.id

       FROM attendance a

       INNER JOIN employees e
       ON a.employee_id = e.id

       WHERE e.user_id = ?
       AND e.status = 'Active'
       AND a.logout_time IS NULL

       ORDER BY a.id DESC

       LIMIT 1`,
      [userId]
    );


  // No active attendance

  if (attendance.length === 0) {

    return {
      attendanceId: null,
      activeBreak: null,
      totalBreakMinutes: 0,
      completedBreaks: 0,
      records: [],
    };

  }

  const attendanceId = attendance[0].id;


  // Retrieve employee break records

  const [records] =
    await pool.execute<BreakDataRow[]>(
      `SELECT

        b.id,
        b.attendance_id,
        e.id AS employee_id,
        e.employee_code,
        e.full_name,

        DATE_FORMAT(
          a.work_date,
          '%Y-%m-%d'
        ) AS work_date,

        DATE_FORMAT(
          b.start_time,
          '%Y-%m-%d %H:%i:%s'
        ) AS start_time,

        DATE_FORMAT(
          b.end_time,
          '%Y-%m-%d %H:%i:%s'
        ) AS end_time,

        CASE

          WHEN b.end_time IS NULL THEN

            GREATEST(
              0,
              TIMESTAMPDIFF(
                MINUTE,
                b.start_time,
                DATE_ADD(
                  UTC_TIMESTAMP(),
                  INTERVAL 330 MINUTE
                )
              )
            )

          ELSE

            COALESCE(
              b.duration_minutes,
              0
            )

        END AS duration_minutes

       FROM breaks b

       INNER JOIN attendance a
       ON b.attendance_id = a.id

       INNER JOIN employees e
       ON a.employee_id = e.id

       WHERE b.attendance_id = ?
       AND e.user_id = ?
       AND e.status = 'Active'

       ORDER BY
         b.start_time DESC,
         b.id DESC`,

      [attendanceId, userId]
    );


  // Identify active break

  const activeBreak =
    records.find(
      (record) => record.end_time === null
    ) || null;


  // Calculate total break minutes

  const totalBreakMinutes =
    records.reduce(
      (total, record) =>
        total + Number(record.duration_minutes),
      0
    );


  // Count completed breaks

  const completedBreaks =
    records.filter(
      (record) => record.end_time !== null
    ).length;


  return {
    attendanceId,
    activeBreak,
    totalBreakMinutes,
    completedBreaks,
    records,
  };

}


// =============================================
// 4. GET ALL BREAK RECORDS FOR HR ADMIN
// =============================================

export async function getAdminBreakRecords(
  search: string = "",
  workDate: string = ""
): Promise<BreakRecord[]> {

  const [records] =
    await pool.execute<BreakDataRow[]>(
      `SELECT

        b.id,
        b.attendance_id,
        e.id AS employee_id,
        e.employee_code,
        e.full_name,

        DATE_FORMAT(
          a.work_date,
          '%Y-%m-%d'
        ) AS work_date,

        DATE_FORMAT(
          b.start_time,
          '%Y-%m-%d %H:%i:%s'
        ) AS start_time,

        DATE_FORMAT(
          b.end_time,
          '%Y-%m-%d %H:%i:%s'
        ) AS end_time,

        CASE

          WHEN b.end_time IS NULL THEN

            GREATEST(
              0,
              TIMESTAMPDIFF(
                MINUTE,
                b.start_time,
                DATE_ADD(
                  UTC_TIMESTAMP(),
                  INTERVAL 330 MINUTE
                )
              )
            )

          ELSE

            COALESCE(
              b.duration_minutes,
              0
            )

        END AS duration_minutes

       FROM breaks b

       INNER JOIN attendance a
       ON b.attendance_id = a.id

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
           OR DATE_FORMAT(
             a.work_date,
             '%Y-%m-%d'
           ) = ?
         )

       ORDER BY
         b.start_time DESC,
         b.id DESC`,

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


// =============================================
// 5. GET HR ADMIN BREAK STATISTICS
// =============================================

export async function getAdminBreakStats() {

  const [rows] =
    await pool.execute<AdminBreakStatsRow[]>(
      `SELECT

        (
          SELECT COUNT(
            DISTINCT a.employee_id
          )

          FROM breaks b

          INNER JOIN attendance a
          ON b.attendance_id = a.id

          INNER JOIN employees e
          ON a.employee_id = e.id

          WHERE b.end_time IS NULL
          AND a.logout_time IS NULL
          AND e.status = 'Active'

        ) AS employees_on_break,


        (
          SELECT COUNT(*)

          FROM breaks b

          INNER JOIN attendance a
          ON b.attendance_id = a.id

          WHERE a.work_date = DATE(
            DATE_ADD(
              UTC_TIMESTAMP(),
              INTERVAL 330 MINUTE
            )
          )

        ) AS total_breaks_today,


        (
          SELECT COUNT(*)

          FROM breaks b

          INNER JOIN attendance a
          ON b.attendance_id = a.id

          WHERE b.end_time IS NOT NULL

          AND a.work_date = DATE(
            DATE_ADD(
              UTC_TIMESTAMP(),
              INTERVAL 330 MINUTE
            )
          )

        ) AS completed_breaks_today,


        (
          SELECT COALESCE(

            SUM(

              CASE

                WHEN b.end_time IS NULL THEN

                  GREATEST(
                    0,
                    TIMESTAMPDIFF(
                      MINUTE,
                      b.start_time,
                      DATE_ADD(
                        UTC_TIMESTAMP(),
                        INTERVAL 330 MINUTE
                      )
                    )
                  )

                ELSE

                  COALESCE(
                    b.duration_minutes,
                    0
                  )

              END

            ),

            0

          )

          FROM breaks b

          INNER JOIN attendance a
          ON b.attendance_id = a.id

          WHERE a.work_date = DATE(
            DATE_ADD(
              UTC_TIMESTAMP(),
              INTERVAL 330 MINUTE
            )
          )

        ) AS total_break_minutes_today`
    );

  const stats = rows[0];

  return {

    employeesOnBreak:
      Number(stats.employees_on_break),

    totalBreaksToday:
      Number(stats.total_breaks_today),

    completedBreaksToday:
      Number(stats.completed_breaks_today),

    totalBreakMinutesToday:
      Number(stats.total_break_minutes_today),

  };

}
