"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import Header from "./Header";
import Footer from "./Footer";

export default function PublicLayout({
  children,
}: {
  children: ReactNode;
}) {

  const pathname = usePathname();

  const isDashboard =
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === "/employee" ||
    pathname.startsWith("/employee/");

  if (isDashboard) {
    return <>{children}</>;
  }

  return (
    <>
      <Header />

      {children}

      <Footer />
    </>
  );
}