import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { RowDataPacket } from "mysql2";
import pool from "../../../../lib/mysql";
import { createSession } from "../../../../lib/session";

interface User extends RowDataPacket {
  id: number;
  email: string;
  password: string;
  role: "employee" | "admin";
  status: "Active" | "Inactive" | null;
}

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    // Validate email and password

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password ||
      email.trim().length > 100 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return NextResponse.json(
        { message: "Enter a valid email and password" },
        { status: 400 }
      );
    }

    // Retrieve user and employee status

    const [users] = await pool.execute<User[]>(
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
        { message: "Invalid email or password" },
        { status: 401 }
      );
    }

    const user = users[0];

    // Verify password

    const passwordMatches = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatches) {
      return NextResponse.json(
        { message: "Invalid email or password" },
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
          message:
            "Your employee account is inactive. Please contact HR.",
        },
        { status: 403 }
      );
    }

    // Create login session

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
      { message: "Something went wrong" },
      { status: 500 }
    );
  }
}