import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import pool from "./mysql";
import { getSession } from "./session";

export async function checkAdminAccess() {

  const session = await getSession();

  if (!session) {
    return NextResponse.json(
      { message: "Please log in first." },
      { status: 401 }
    );
  }

  const [users] = await pool.execute<RowDataPacket[]>(
    "SELECT role FROM users WHERE id = ?",
    [session.userId]
  );

  if (users.length === 0) {
    return NextResponse.json(
      { message: "User account not found." },
      { status: 401 }
    );
  }

  if (users[0].role !== "admin") {
    return NextResponse.json(
      { message: "HR Admin access required." },
      { status: 403 }
    );
  }

  return null;
}