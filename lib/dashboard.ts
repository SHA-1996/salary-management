import pool from "./mysql";
import type { RowDataPacket } from "mysql2";

interface DashboardStats extends RowDataPacket {
  total_employees: number;
  active_employees: number;
  inactive_employees: number;
  total_basic_salary: number | string;
}

export async function getDashboardStats() {

  const [rows] = await pool.execute<DashboardStats[]>(`
    SELECT
      COUNT(*) AS total_employees,

      COUNT(
        CASE
          WHEN status = 'Active' THEN 1
        END
      ) AS active_employees,

      COUNT(
        CASE
          WHEN status = 'Inactive'
            OR status IS NULL THEN 1
        END
      ) AS inactive_employees,

      COALESCE(
        SUM(
          CASE
            WHEN status = 'Active'
            THEN basic_salary
            ELSE 0
          END
        ), 0
      ) AS total_basic_salary

    FROM employees
  `);

  const stats = rows[0];

  return {
    totalEmployees: Number(stats.total_employees),
    activeEmployees: Number(stats.active_employees),
    inactiveEmployees: Number(stats.inactive_employees),
    totalBasicSalary: Number(stats.total_basic_salary),
  };
}