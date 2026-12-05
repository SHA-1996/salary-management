
import { NextResponse } from "next/server";
import pool from "../../../lib/mysql";
import { checkAdminAccess } from "../../../lib/api-auth";

export async function GET() {
  try {
    const denied = await checkAdminAccess();
    if (denied) return denied;
    const [tables] = await pool.query("SHOW TABLES");

    return NextResponse.json({
      success: true,
      message: "Database connected successfully",
      tables: tables,
    });

  } catch (error) {
    console.error("Database connection error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Database connection failed",
      },
      { status: 500 }
    );
  }
}
