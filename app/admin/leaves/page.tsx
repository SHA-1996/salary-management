import Link from "next/link";
import { Suspense } from "react";
import { requireRole } from "../../../lib/auth";
import { listLeaves } from "../../../lib/records";
import { validMonth } from "../../../lib/payroll-rules";

import DashboardLayout from "../../../components/DashboardLayout";
import RecordTable from "../../../components/RecordTable";

type Props={searchParams:Promise<{month?:string;search?:string}>};
async function Content({searchParams}:Props){
 const user=await requireRole("admin");const params=await searchParams;
 const month=typeof params.month==="string"&&validMonth(params.month)?params.month:"";
 const search=typeof params.search==="string"?params.search.slice(0,100):"";
 const rows=await listLeaves(undefined,month,search);
 return <DashboardLayout title="Leave Records" email={user.email} role="admin"><div className="space-y-5"><h1 className="text-2xl font-bold">Leave Records</h1>
 
 <form className="flex flex-wrap items-end gap-3 rounded-xl border bg-white p-4"><label>Month<input type="month" name="month" defaultValue={month} className="block border rounded p-2"/></label><label>Employee search<input name="search" defaultValue={search} className="block border rounded p-2"/></label><button className="bg-blue-700 text-white rounded p-2">Filter</button><Link href="/admin/leaves" className="p-2">Reset</Link></form>
 <p className="text-sm">{rows.length} records</p><RecordTable headers={["Employee", "Type", "Start", "End", "Days", "Reason", "Status"]} rows={rows.map(r=>[r.employee_code+" — "+r.full_name,r.leave_type,r.start_date,r.end_date,r.days,r.reason,r.status])}/></div></DashboardLayout>;
}
export default function Page(props:Props){return <Suspense fallback={<p>Loading...</p>}><Content {...props}/></Suspense>;}
