"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  Coffee,
  Clock,
  CalendarDays,
  Wallet,
  ChartColumn,
} from "lucide-react";

type SidebarProps = {
  role: "employee" | "admin";
};

export default function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();

  const employeeMenu = [
    {
      name: "Dashboard",
      href: "/employee/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "My Attendance",
      href: "/employee/attendance",
      icon: CalendarCheck,
    },
    {
      name: "Break Time",
      href: "/employee/breaks",
      icon: Coffee,
    },
    {
      name: "Working History",
      href: "/employee/history",
      icon: Clock,
    },
    {
      name: "My Leaves",
      href: "/employee/leaves",
      icon: CalendarDays,
    },
    {
      name: "My Salary",
      href: "/employee/salary",
      icon: Wallet,
    },
  ];

  const adminMenu = [
    {
      name: "Dashboard",
      href: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Employees",
      href: "/admin/employees",
      icon: Users,
    },
    {
      name: "Attendance",
      href: "/admin/attendance",
      icon: CalendarCheck,
    },
    {
      name: "Break Records",
      href: "/admin/breaks",
      icon: Coffee,
    },
    {
      name: "Leave Records",
      href: "/admin/leaves",
      icon: CalendarDays,
    },
    {
      name: "Salary Management",
      href: "/admin/salary",
      icon: Wallet,
    },
    {
      name: "Reports",
      href: "/admin/reports",
      icon: ChartColumn,
    },
  ];

  const menuItems =
    role === "admin" ? adminMenu : employeeMenu;

  return (
    <aside className="w-full md:w-64 bg-blue-950 text-white flex flex-col shrink-0">

      <div className="p-6 border-b border-blue-800">

        <h1 className="text-xl font-bold">
          Staff Salary
        </h1>

        <p className="text-sm text-blue-200">
          Management System
        </p>

      </div>

      <div className="p-4">

        <p className="text-xs uppercase text-blue-300 mb-4">
          {role === "admin"
            ? "Administration"
            : "Employee Portal"}
        </p>

        <nav className="space-y-2">

          {menuItems.map((item) => {
            const Icon = item.icon;

            const isActive =
              pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-blue-100 hover:bg-blue-900"
                }`}
              >

                <Icon size={20} />

                <span>{item.name}</span>

              </Link>
            );
          })}

        </nav>

      </div>

      <div className="mt-auto p-5 border-t border-blue-800 text-xs text-blue-300">

        Staff Salary Management System

      </div>

    </aside>
  );
}