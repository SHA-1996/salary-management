import type { ReactNode } from "react";
import Sidebar from "./Sidebar";
import DashboardHeader from "./DashboardHeader";

type DashboardLayoutProps = {
  children: ReactNode;
  title: string;
  email: string;
  role: "employee" | "admin";
};

export default function DashboardLayout({
  children,
  title,
  email,
  role,
}: DashboardLayoutProps) {

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-100 text-gray-900">

      <Sidebar role={role} />

      <div className="flex-1 min-w-0">

        <DashboardHeader
          title={title}
          email={email}
          role={role}
        />

        <main className="p-4 md:p-6">

          {children}

        </main>

      </div>

    </div>
  );
}