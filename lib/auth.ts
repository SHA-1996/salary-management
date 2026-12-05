import { redirect } from "next/navigation";
import { RowDataPacket } from "mysql2";
import pool from "./mysql";
import { getSession } from "./session";

interface User extends RowDataPacket {
  id: number;
  email: string;
  role: "employee" | "admin";
  status: "Active" | "Inactive" | null;
}

export async function requireRole(
  requiredRole: "employee" | "admin"
) {

  // Check existing session

  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  // Retrieve current user information

  const [users] = await pool.execute<User[]>(
    `SELECT
      u.id,
      u.email,
      u.role,
      e.status
    FROM users u
    LEFT JOIN employees e
      ON u.id = e.user_id
    WHERE u.id = ?`,
    [session.userId]
  );

  const user = users[0];

  // Check whether the user exists

  if (!user) {
    redirect("/login");
  }

  // Block inactive employees

  if (
    user.role === "employee" &&
    user.status !== "Active"
  ) {
    redirect("/login");
  }

  // Check user role

  if (user.role !== requiredRole) {
    if (user.role === "admin") {
      redirect("/admin/dashboard");
    }

    redirect("/employee/dashboard");
  }

  return user;
}