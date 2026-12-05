
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Staff Salary Management System",
  description: "Employee attendance, leave and salary management application.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col antialiased">
        {children}
      </body>
    </html>
  );
}
