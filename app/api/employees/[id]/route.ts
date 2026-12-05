import { NextResponse } from "next/server";
import type {
  RowDataPacket,
  ResultSetHeader,
} from "mysql2";

import bcrypt from "bcryptjs";

import pool from "../../../../lib/mysql";
import { checkAdminAccess } from "../../../../lib/api-auth";
import { validateEmployee } from "../../../../lib/employee-validation";
import type { EmployeeFormData } from "../../../../types/employee";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// PUT - Update employee information

export async function PUT(
  request: Request,
  context: RouteContext
) {
  try {
    const accessError = await checkAdminAccess();

    if (accessError) {
      return accessError;
    }

    const { id } = await context.params;
    const employeeId = Number(id);

    if (
      !Number.isSafeInteger(employeeId) ||
      employeeId <= 0
    ) {
      return NextResponse.json(
        { message: "Invalid employee ID." },
        { status: 400 }
      );
    }

    const data: EmployeeFormData =
      await request.json();

    const validationError =
      validateEmployee(data, false);

    if (validationError) {
      return NextResponse.json(
        { message: validationError },
        { status: 400 }
      );
    }

    const hashedPassword = data.password
      ? await bcrypt.hash(data.password, 12)
      : null;

    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [employees] =
        await connection.execute<RowDataPacket[]>(
          `SELECT user_id FROM employees
           WHERE id = ? FOR UPDATE`,
          [employeeId]
        );

      if (employees.length === 0) {
        await connection.rollback();

        return NextResponse.json(
          { message: "Employee not found." },
          { status: 404 }
        );
      }

      const userId = employees[0].user_id;

      // Update login information

      if (hashedPassword) {
        await connection.execute(
          `UPDATE users
           SET email = ?, password = ?
           WHERE id = ?`,
          [
            data.email.trim().toLowerCase(),
            hashedPassword,
            userId,
          ]
        );
      } else {
        await connection.execute(
          `UPDATE users
           SET email = ?
           WHERE id = ?`,
          [
            data.email.trim().toLowerCase(),
            userId,
          ]
        );
      }

      // Update employee information

      await connection.execute(
        `UPDATE employees SET
          employee_code = ?,
          full_name = ?,
          phone = ?,
          department = ?,
          designation = ?,
          joining_date = ?,
          basic_salary = ?,
          status = ?
         WHERE id = ?`,
        [
          data.employee_code.trim().toUpperCase(),
          data.full_name.trim(),
          data.phone.trim() || null,
          data.department.trim() || null,
          data.designation.trim() || null,
          data.joining_date,
          data.basic_salary,
          data.status,
          employeeId,
        ]
      );

      await connection.commit();

      return NextResponse.json({
        success: true,
        message: "Employee updated successfully.",
      });

    } catch (error) {
      await connection.rollback();
      throw error;

    } finally {
      connection.release();
    }

  } catch (error) {
    console.error("Update employee error:", error);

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
      { message: "Failed to update employee." },
      { status: 500 }
    );
  }
}

// DELETE - Deactivate employee

export async function DELETE(
  request: Request,
  context: RouteContext
) {
  try {
    const accessError = await checkAdminAccess();

    if (accessError) {
      return accessError;
    }

    const { id } = await context.params;
    const employeeId = Number(id);

    if (
      !Number.isSafeInteger(employeeId) ||
      employeeId <= 0
    ) {
      return NextResponse.json(
        { message: "Invalid employee ID." },
        { status: 400 }
      );
    }

    const [result] =
      await pool.execute<ResultSetHeader>(
        `UPDATE employees
         SET status = 'Inactive'
         WHERE id = ?`,
        [employeeId]
      );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { message: "Employee not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Employee deactivated successfully.",
    });

  } catch (error) {
    console.error("Deactivate employee error:", error);

    return NextResponse.json(
      { message: "Failed to deactivate employee." },
      { status: 500 }
    );
  }
}