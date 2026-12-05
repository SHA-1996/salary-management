
export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 py-5">

      <div className="max-w-7xl mx-auto px-6 text-center">

        <p className="text-sm">
          &copy; {new Date().getFullYear()} Staff Salary Management System.
        </p>

        <p className="text-xs text-slate-400 mt-2">
          Employee Attendance, Leave and Payroll Management
        </p>

      </div>

    </footer>
  );
}
