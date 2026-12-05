import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import type { RowDataPacket } from "mysql2";

import pool from "../../../../lib/mysql";
import { createSession } from "../../../../lib/session";
import { recordLogin } from "../../../../lib/attendance";

interface UserRow extends RowDataPacket {
  id: number;
  email: string;
  password: string;
  role: "admin" | "employee";
  status: string | null;
}

export async function POST(request: Request) {

  try {

    const { email, password } = await request.json();

    // Validate login information

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password ||
      email.length > 100 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {

      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid email and password",
        },
        { status: 400 }
      );

    }

    // Find the user

    const [users] = await pool.execute<UserRow[]>(
      `SELECT
        u.id,
        u.email,
        u.password,
        u.role,
        e.status
       FROM users u
       LEFT JOIN employees e
       ON u.id = e.user_id
       WHERE u.email = ?`,
      [email.trim().toLowerCase()]
    );

    if (users.length === 0) {

      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password",
        },
        { status: 401 }
      );

    }

    const user = users[0];

    // Verify password

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {

      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password",
        },
        { status: 401 }
      );

    }

    // Prevent inactive employee login

    if (
      user.role === "employee" &&
      user.status !== "Active"
    ) {

      return NextResponse.json(
        {
          success: false,
          message:
            "Your employee account is inactive. Please contact HR.",
        },
        { status: 403 }
      );

    }

    // Automatically record employee attendance

    if (user.role === "employee") {

      await recordLogin(user.id);

    }

    // Create authentication session

    await createSession({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return NextResponse.json({
      success: true,
      message: "Login successful",
      role: user.role,
    });

  } catch (error) {

    console.error("Login error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to login. Please try again.",
      },
      { status: 500 }
    );

  }
}