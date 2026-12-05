import { UserRound } from "lucide-react";
import LogoutButton from "./LogoutButton";

type DashboardHeaderProps = {
  title: string;
  email: string;
  role: "employee" | "admin";
};

export default function DashboardHeader({
  title,
  email,
  role,
}: DashboardHeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex flex-wrap justify-between items-center gap-4">

      <h1 className="text-xl font-bold text-blue-950">
        {title}
      </h1>

      <div className="flex flex-wrap items-center gap-4">

        <div className="bg-blue-100 text-blue-900 p-3 rounded-full">
          <UserRound size={22} />
        </div>

        <div>

          <p className="text-sm font-semibold text-gray-800 break-all">
            {email}
          </p>

          <p className="text-xs text-gray-500">
            {role === "admin"
              ? "HR Administrator"
              : "Employee"}
          </p>

        </div>

        <LogoutButton />

      </div>

    </header>
  );
}