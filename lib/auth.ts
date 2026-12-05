import { redirect } from "next/navigation";
import { RowDataPacket } from "mysql2";
import pool from "./mysql";
import { getSession } from "./session";

interface User extends RowDataPacket {
  id: number;
  email: string;
  role: "employee" | "admin";
}

export async function requireRole(
  requiredRole: "employee" | "admin"
) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const [users] = await pool.execute<User[]>(
    "SELECT id, email, role FROM users WHERE id = ?",
    [session.userId]
  );

  const user = users[0];

  if (!user) {
    redirect("/login");
  }

  if (user.role !== requiredRole) {
    if (user.role === "admin") {
      redirect("/admin/dashboard");
    }

    redirect("/employee/dashboard");
  }

  return user;
}