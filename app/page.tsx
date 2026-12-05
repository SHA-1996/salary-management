
import Link from "next/link";

import {
  Users,
  Clock,
  Coffee,
  CalendarDays,
  Wallet,
  ArrowRight,
} from "lucide-react";

import Header from "../components/Header";
import Footer from "../components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">

      {/* Header Section */}

      <Header />

      <main className="flex-1">

        {/* Hero Section */}

        <section className="bg-slate-100 py-20 px-6">

          <div className="max-w-5xl mx-auto text-center">

            <div className="bg-blue-100 text-blue-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Users size={40} />
            </div>

            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
              Staff Salary Management System
            </h1>

            <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-8">
              A centralized platform for managing employee
              attendance, working hours, leave records
              and monthly salaries.
            </p>

            <Link
              href="/login"
              className="inline-flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold transition"
            >
              Login to your account
              <ArrowRight size={20} />
            </Link>

          </div>

        </section>

        {/* Features Section */}

        <section className="max-w-7xl mx-auto px-6 py-12">

          <h2 className="text-3xl font-bold text-center mb-3">
            System Features
          </h2>

          <p className="text-slate-500 text-center mb-10">
            Everything you need to manage employee records
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

            {/* Attendance Card */}

            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition">

              <Clock size={36} className="text-blue-600 mb-4" />

              <h3 className="text-xl font-semibold mb-2">
                Attendance
              </h3>

              <p className="text-slate-600">
                Automatically record employee login
                and logout times.
              </p>

            </div>

            {/* Break Management Card */}

            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition">

              <Coffee size={36} className="text-blue-600 mb-4" />

              <h3 className="text-xl font-semibold mb-2">
                Break Management
              </h3>

              <p className="text-slate-600">
                Record and monitor employee break durations.
              </p>

            </div>

            {/* Leave Management Card */}

            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition">

              <CalendarDays size={36} className="text-blue-600 mb-4" />

              <h3 className="text-xl font-semibold mb-2">
                Leave Management
              </h3>

              <p className="text-slate-600">
                Submit leave applications and view
                previous leave records.
              </p>

            </div>

            {/* Salary Management Card */}

            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition">

              <Wallet size={36} className="text-blue-600 mb-4" />

              <h3 className="text-xl font-semibold mb-2">
                Salary Management
              </h3>

              <p className="text-slate-600">
                Manage and view employee monthly
                salary information.
              </p>

            </div>

          </div>

        </section>

        {/* Working Hours Section */}

        <section className="bg-white border-t border-slate-200 py-10 px-6">

          <div className="text-center">

            <Clock size={32} className="text-blue-600 mx-auto mb-3" />

            <h2 className="text-xl font-semibold mb-2">
              Company Working Hours
            </h2>

            <p className="text-3xl font-bold text-slate-900">
              08:00 AM - 05:00 PM
            </p>

          </div>

        </section>

      </main>

      {/* Footer Section */}

      <Footer />

    </div>
  );
}
