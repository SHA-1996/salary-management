import { Suspense } from "react";
import { requireRole } from "../../../lib/auth";
import { getCurrentMonth } from "../../../lib/working-history";
import { validMonth } from "../../../lib/payroll-rules";
import pool from "../../../lib/mysql";
import type { RowDataPacket } from "mysql2";
import DashboardLayout from "../../../components/DashboardLayout";
import RecordTable from "../../../components/RecordTable";
import HolidayPanel from "../../../components/HolidayPanel";
import { formatDuration } from "../../../lib/format";
type Props={searchParams:Promise<{month?:string}>};
async function Content({searchParams}:Props){
 const user=await requireRole("admin");const params=await searchParams;
 const month=typeof params.month==="string"&&validMonth(params.month)?params.month:getCurrentMonth();
 const [rows]=await pool.execute<RowDataPacket[]>(`SELECT e.employee_code,e.full_name, (SELECT COUNT(*) FROM attendance a WHERE a.employee_id=e.id AND DATE_FORMAT(a.work_date,'%Y-%m')=? AND a.logout_time IS NOT NULL) days, (SELECT COALESCE(SUM(a.worked_minutes),0) FROM attendance a WHERE a.employee_id=e.id AND DATE_FORMAT(a.work_date,'%Y-%m')=? AND a.logout_time IS NOT NULL) worked, (SELECT COALESCE(SUM(a.total_break_minutes),0) FROM attendance a WHERE a.employee_id=e.id AND DATE_FORMAT(a.work_date,'%Y-%m')=? AND a.logout_time IS NOT NULL) breaks, (SELECT COALESCE(SUM(DATEDIFF(LEAST(l.end_date,LAST_DAY(CONCAT(?,'-01'))),GREATEST(l.start_date,CONCAT(?,'-01')))+1),0) FROM leaves l WHERE l.employee_id=e.id AND l.status='Submitted' AND l.start_date<=LAST_DAY(CONCAT(?,'-01')) AND l.end_date>=CONCAT(?,'-01')) leave_days, (SELECT s.net_salary FROM salaries s WHERE s.employee_id=e.id AND s.salary_month=?) net FROM employees e ORDER BY e.employee_code`,Array(8).fill(month));
 return <DashboardLayout title="Reports" email={user.email} role="admin"><div className="space-y-5"><h1 className="text-2xl font-bold">Monthly Reports</h1><form className="flex gap-3"><input aria-label="Report month" type="month" name="month" defaultValue={month} className="border rounded p-2" required/><button className="bg-blue-700 text-white rounded p-2">Filter</button></form><p>Completed attendance only. Leave days are submitted calendar days within the month, not approved absences.</p><RecordTable headers={["Code","Employee","Completed days","Worked","Breaks","Submitted leave days","Net salary (LKR)"]} rows={rows.map(r=>[r.employee_code,r.full_name,Number(r.days),formatDuration(Number(r.worked)),formatDuration(Number(r.breaks)),Number(r.leave_days),r.net])}/><HolidayPanel key={month.slice(0,4)} year={month.slice(0,4)}/></div></DashboardLayout>;
}
export default function Page(props:Props){return <Suspense fallback={<p>Loading reports...</p>}><Content {...props}/></Suspense>;}
