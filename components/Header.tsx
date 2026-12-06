
import Link from "next/link";
import { Building2, LogIn } from "lucide-react";

export default function Header() {
  return (
    <header className="bg-slate-900 text-white shadow-md">

      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        <Link href="/" className="flex items-center gap-3">

          <div className="bg-blue-600 p-3 rounded-lg">
            <Building2 size={26} />
          </div>

          <div>
            <h1 className="text-xl font-bold">
              SSMS
            </h1>

            <p className="text-xs text-slate-300">
              Staff Salary Management
            </p>
          </div>

        </Link>

        <Link
          href="/login"
          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg flex items-center gap-2 transition"
        >
          <LogIn size={20} />
          Login
        </Link>

      </div>

    </header>
  );
}
