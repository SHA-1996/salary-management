import { NextResponse } from "next/server";
import type { RowDataPacket, ResultSetHeader } from "mysql2";
import bcrypt from "bcryptjs";

import pool from "../../../lib/mysql";
import { checkAdminAccess } from "../../../lib/api-auth";
import { validateEmployee } from "../../../lib/employee-validation";
import type { EmployeeFormData } from "../../../types/employee";

// GET - Retrieve all employees

export async function GET() {
  try {
    const accessError = await checkAdminAccess();

    if (accessError) {
      return accessError;
    }

    const [rows] = await pool.execute<RowDataPacket[]>(`
      SELECT
        e.id,
        e.user_id,
        e.employee_code,
        e.full_name,
        u.email,
        e.phone,
        e.department,
        e.designation,
        DATE_FORMAT(
          e.joining_date, '%Y-%m-%d'
        ) AS joining_date,
        e.basic_salary,
        COALESCE(e.status, 'Inactive') AS status
      FROM employees e
      INNER JOIN users u
        ON e.user_id = u.id
      ORDER BY e.id ASC
    `);

    const employees = rows.map((employee) => ({
      ...employee,
      basic_salary: Number(employee.basic_salary),
    }));

    return NextResponse.json({
      success: true,
      employees: employees,
    });

  } catch (error) {
    console.error("Get employees error:", error);

    return NextResponse.json(
      { message: "Failed to retrieve employees." },
      { status: 500 }
    );
  }
}

// POST - Register a new employee

export async function POST(request: Request) {
  try {
    const accessError = await checkAdminAccess();

    if (accessError) {
      return accessError;
    }

    const data: EmployeeFormData =
      await request.json();

    const validationError =
      validateEmployee(data, true);

    if (validationError) {
      return NextResponse.json(
        { message: validationError },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(
      data.password,
      12
    );

    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      // Create login account

      const [userResult] =
        await connection.execute<ResultSetHeader>(
          `INSERT INTO users
           (email, password, role)
           VALUES (?, ?, 'employee')`,
          [
            data.email.trim().toLowerCase(),
            hashedPassword,
          ]
        );

      const userId = userResult.insertId;

      // Create employee record

      const [employeeResult] =
        await connection.execute<ResultSetHeader>(
          `INSERT INTO employees (
            user_id,
            employee_code,
            full_name,
            phone,
            department,
            designation,
            joining_date,
            basic_salary,
            status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            userId,
            data.employee_code.trim().toUpperCase(),
            data.full_name.trim(),
            data.phone.trim() || null,
            data.department.trim() || null,
            data.designation.trim() || null,
            data.joining_date,
            data.basic_salary,
            data.status,
          ]
        );

      await connection.commit();

      return NextResponse.json(
        {
          success: true,
          message: "Employee registered successfully.",
          employeeId: employeeResult.insertId,
        },
        { status: 201 }
      );

    } catch (error) {
      await connection.rollback();
      throw error;

    } finally {
      connection.release();
    }

  } catch (error) {
    console.error("Register employee error:", error);

    if (
      (error as { code?: string }).code ===
      "ER_DUP_ENTRY"
    ) {
      return NextResponse.json(
        {
          message:
            "Email or employee code already exists.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: "Failed to register employee." },
      { status: 500 }
    );
  }
}