import Link from "next/link";
import { Suspense } from "react";
import { requireRole } from "../../../lib/auth";
import { listSalaries } from "../../../lib/records";
import { validMonth } from "../../../lib/payroll-rules";

import DashboardLayout from "../../../components/DashboardLayout";
import RecordTable from "../../../components/RecordTable";

type Props={searchParams:Promise<{month?:string;search?:string}>};
async function Content({searchParams}:Props){
 const user=await requireRole("employee");const params=await searchParams;
 const month=typeof params.month==="string"&&validMonth(params.month)?params.month:"";
 
 const rows=await listSalaries(user.id,month);
 return <DashboardLayout title="My Salary" email={user.email} role="employee"><div className="space-y-5"><h1 className="text-2xl font-bold">My Salary</h1>
 
 <form className="flex flex-wrap items-end gap-3 rounded-xl border bg-white p-4"><label>Month<input type="month" name="month" defaultValue={month} className="block border rounded p-2"/></label><button className="bg-blue-700 text-white rounded p-2">Filter</button><Link href="/employee/salary" className="p-2">Reset</Link></form>
 <p className="text-sm">{rows.length} records</p><RecordTable headers={["Employee", "Month", "Basic (LKR)", "Allowances", "Overtime", "Deductions", "Net (LKR)"]} rows={rows.map(r=>[r.employee_code+" — "+r.full_name,r.salary_month,r.basic_salary,r.allowances,r.overtime,r.deductions,r.net_salary])}/></div></DashboardLayout>;
}
export default function Page(props:Props){return <Suspense fallback={<p>Loading...</p>}><Content {...props}/></Suspense>;}
