
import pool from "./mysql";

import type { RowDataPacket } from "mysql2";

import type {
  AttendanceRecord,
  EmployeeAttendanceInfo,
} from "../types/attendance";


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

interface EmployeeDetailsRow extends RowDataPacket {
  full_name: string;
  employee_code: string;
}

type AttendanceDataRow = RowDataPacket & AttendanceRecord;

interface AdminAttendanceStatsRow extends RowDataPacket {
  active_employees: number;
  attended_today: number;
  currently_working: number;
  late_today: number;
}


// =============================================
// 1. RECORD EMPLOYEE LOGIN
// =============================================

export async function recordLogin(userId: number) {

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

      throw new Error("Active employee not found");

    }

    const employeeId = employees[0].id;


    // Check for an existing open attendance record

    const [openRecords] =
      await connection.execute<AttendanceRow[]>(
        `SELECT id
         FROM attendance
         WHERE employee_id = ?
         AND logout_time IS NULL
         LIMIT 1`,
        [employeeId]
      );


    // Prevent duplicate attendance sessions

    if (openRecords.length > 0) {

      await connection.commit();

      return;

    }


    // Create attendance record using Sri Lanka time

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

    console.error("Attendance login error:", error);

    throw error;

  } finally {

    connection.release();

  }

}


// =============================================
// 2. RECORD EMPLOYEE LOGOUT
// =============================================

export async function recordLogout(userId: number) {

  const connection = await pool.getConnection();

  try {

    await connection.beginTransaction();


    // Identify employee

    const [employees] =
      await connection.execute<EmployeeRow[]>(
        `SELECT id, status
         FROM employees
         WHERE user_id = ?
         FOR UPDATE`,
        [userId]
      );

    if (employees.length === 0) {

      throw new Error("Employee record not found");

    }

    const employeeId = employees[0].id;


    // Find active attendance records

    const [attendance] =
      await connection.execute<AttendanceRow[]>(
        `SELECT id
         FROM attendance
         WHERE employee_id = ?
         AND logout_time IS NULL
         FOR UPDATE`,
        [employeeId]
      );


    // No open attendance to close

    if (attendance.length === 0) {

      await connection.commit();

      return;

    }


    // Complete active attendance records

    for (const record of attendance) {

      const attendanceId = record.id;


      // Record logout time

      await connection.execute(
        `UPDATE attendance

         SET logout_time = DATE_ADD(
           UTC_TIMESTAMP(),
           INTERVAL 330 MINUTE
         )

         WHERE id = ?`,

        [attendanceId]
      );


      // Automatically close any unfinished breaks

      await connection.execute(
        `UPDATE breaks b

         INNER JOIN attendance a
         ON b.attendance_id = a.id

         SET

           b.end_time = a.logout_time,

           b.duration_minutes = GREATEST(
             0,
             TIMESTAMPDIFF(
               MINUTE,
               b.start_time,
               a.logout_time
             )
           )

         WHERE b.attendance_id = ?
         AND b.end_time IS NULL`,

        [attendanceId]
      );


      // Calculate total completed break minutes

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


      // Calculate final worked minutes

      await connection.execute(
        `UPDATE attendance

         SET worked_minutes = GREATEST(

           0,

           TIMESTAMPDIFF(
             MINUTE,
             login_time,
             logout_time
           )

           - COALESCE(
             total_break_minutes,
             0
           )

         )

         WHERE id = ?`,

        [attendanceId]
      );

    }

    await connection.commit();

  } catch (error) {

    await connection.rollback();

    console.error("Attendance logout error:", error);

    throw error;

  } finally {

    connection.release();

  }

}


// =============================================
// 3. GET EMPLOYEE ATTENDANCE RECORDS
// =============================================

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
          a.work_date,
          '%Y-%m-%d'
        ) AS work_date,

        DATE_FORMAT(
          a.login_time,
          '%Y-%m-%d %H:%i:%s'
        ) AS login_time,

        DATE_FORMAT(
          a.logout_time,
          '%Y-%m-%d %H:%i:%s'
        ) AS logout_time,


        -- Calculate completed and ongoing break minutes

        COALESCE(
          a.total_break_minutes,
          0
        )

        +

        CASE

          WHEN a.logout_time IS NULL THEN

            COALESCE(

              (
                SELECT SUM(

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

                )

                FROM breaks b

                WHERE b.attendance_id = a.id
                AND b.end_time IS NULL
              ),

              0

            )

          ELSE 0

        END AS total_break_minutes,


        -- Calculate net working minutes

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
              )

              - COALESCE(
                a.total_break_minutes,
                0
              )

              - COALESCE(

                (
                  SELECT SUM(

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

                  )

                  FROM breaks b

                  WHERE b.attendance_id = a.id
                  AND b.end_time IS NULL
                ),

                0

              )

            )

          ELSE

            COALESCE(
              a.worked_minutes,
              0
            )

        END AS worked_minutes,

        a.status


       FROM attendance a

       INNER JOIN employees e
       ON a.employee_id = e.id

       WHERE e.user_id = ?
       AND e.status = 'Active'

       ORDER BY
         a.work_date DESC,
         a.id DESC`,

      [userId]
    );

  return records;

}


// =============================================
// 4. GET EMPLOYEE DASHBOARD INFORMATION
// =============================================

export async function getEmployeeAttendanceInfo(
  userId: number
): Promise<EmployeeAttendanceInfo> {


  // Retrieve employee information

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

  if (employees.length === 0) {

    throw new Error("Employee not found");

  }


  // Retrieve employee attendance history

  const records = await getEmployeeAttendance(
    userId
  );


  // Get current Sri Lanka date

  const today = new Date(
    Date.now() + 330 * 60 * 1000
  )
    .toISOString()
    .slice(0, 10);


  // Find current attendance session

  const currentAttendance =

    records.find(
      (record) => record.logout_time === null
    )

    ||

    records.find(
      (record) => record.work_date === today
    )

    ||

    null;


  // Return employee dashboard information

  return {

    full_name:
      employees[0].full_name,

    employee_code:
      employees[0].employee_code,

    currentAttendance,

    recentAttendance:
      records.slice(0, 5),

  };

}


// =============================================
// 5. GET HR ADMIN ATTENDANCE RECORDS
// =============================================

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
          a.work_date,
          '%Y-%m-%d'
        ) AS work_date,

        DATE_FORMAT(
          a.login_time,
          '%Y-%m-%d %H:%i:%s'
        ) AS login_time,

        DATE_FORMAT(
          a.logout_time,
          '%Y-%m-%d %H:%i:%s'
        ) AS logout_time,


        -- Calculate completed and ongoing break minutes

        COALESCE(
          a.total_break_minutes,
          0
        )

        +

        CASE

          WHEN a.logout_time IS NULL THEN

            COALESCE(

              (
                SELECT SUM(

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

                )

                FROM breaks b

                WHERE b.attendance_id = a.id
                AND b.end_time IS NULL
              ),

              0

            )

          ELSE 0

        END AS total_break_minutes,


        -- Calculate net working minutes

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
              )

              - COALESCE(
                a.total_break_minutes,
                0
              )

              - COALESCE(

                (
                  SELECT SUM(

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

                  )

                  FROM breaks b

                  WHERE b.attendance_id = a.id
                  AND b.end_time IS NULL
                ),

                0

              )

            )

          ELSE

            COALESCE(
              a.worked_minutes,
              0
            )

        END AS worked_minutes,

        a.status


       FROM attendance a

       INNER JOIN employees e
       ON a.employee_id = e.id


       WHERE

         (
           ? = ''

           OR e.full_name LIKE CONCAT(
             '%', ?, '%'
           )

           OR e.employee_code LIKE CONCAT(
             '%', ?, '%'
           )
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

         a.work_date DESC,
         a.login_time DESC`,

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
// 6. GET HR ADMIN ATTENDANCE STATISTICS
// =============================================

export async function getAdminAttendanceStats() {

  const [rows] =
    await pool.execute<AdminAttendanceStatsRow[]>(
      `SELECT


        -- Count active employees

        (
          SELECT COUNT(*)

          FROM employees

          WHERE status = 'Active'

        ) AS active_employees,


        -- Count employees attended today

        (
          SELECT COUNT(
            DISTINCT employee_id
          )

          FROM attendance

          WHERE work_date = DATE(
            DATE_ADD(
              UTC_TIMESTAMP(),
              INTERVAL 330 MINUTE
            )
          )

        ) AS attended_today,


        -- Count currently working employees
        -- Exclude employees currently on break

        (
          SELECT COUNT(
            DISTINCT a.employee_id
          )

          FROM attendance a

          INNER JOIN employees e
          ON a.employee_id = e.id

          WHERE a.logout_time IS NULL
          AND e.status = 'Active'

          AND NOT EXISTS (

            SELECT 1

            FROM breaks b

            WHERE b.attendance_id = a.id
            AND b.end_time IS NULL

          )

        ) AS currently_working,


        -- Count employees who arrived late today

        (
          SELECT COUNT(
            DISTINCT employee_id
          )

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


  // Return HR dashboard statistics

  return {

    activeEmployees:
      Number(stats.active_employees),

    attendedToday:
      Number(stats.attended_today),

    currentlyWorking:
      Number(stats.currently_working),

    lateToday:
      Number(stats.late_today),

  };

}
