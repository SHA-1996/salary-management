import pool from "./mysql";
import type { RowDataPacket } from "mysql2";
import { moneyCents, netCents, validMonth, validDate, ValidationError } from "./payroll-rules";
export const leaveTypes = ["Annual Leave", "Casual Leave", "Medical Leave", "Other"];
export interface LeaveRecord extends RowDataPacket { id:number; full_name:string; employee_code:string; leave_type:string; start_date:string; end_date:string; reason:string; status:string; days:number; }
export interface SalaryRecord extends RowDataPacket { id:number; employee_id:number; full_name:string; employee_code:string; salary_month:string; basic_salary:string; allowances:string; overtime:string; deductions:string; net_salary:string; }
export interface StaffOption extends RowDataPacket { id:number; full_name:string; employee_code:string; basic_salary:string; }
export async function listLeaves(userId?:number, month="", search="") {
 const [rows] = await pool.execute<LeaveRecord[]>(`SELECT l.id,e.full_name,e.employee_code,l.leave_type,DATE_FORMAT(l.start_date,'%Y-%m-%d') start_date,DATE_FORMAT(l.end_date,'%Y-%m-%d') end_date,l.reason,l.status,DATEDIFF(l.end_date,l.start_date)+1 days FROM leaves l JOIN employees e ON e.id=l.employee_id WHERE (? IS NULL OR e.user_id=?) AND (?='' OR (DATE_FORMAT(l.start_date,'%Y-%m')<=? AND DATE_FORMAT(l.end_date,'%Y-%m')>=?)) AND (?='' OR e.full_name LIKE CONCAT('%',?,'%') OR e.employee_code LIKE CONCAT('%',?,'%')) ORDER BY l.start_date DESC,l.id DESC`,[userId??null,userId??null,month,month,month,search,search,search]);
 return rows;
}
export async function submitLeave(userId:number, data:Record<string,unknown>) {
 const {leave_type,start_date,end_date,reason}=data;
 if(typeof leave_type!=="string" || !leaveTypes.includes(leave_type) || typeof start_date!=="string" || typeof end_date!=="string" || !validDate(start_date) || !validDate(end_date) || end_date<start_date || typeof reason!=="string" || !reason.trim() || reason.length>1000) throw new ValidationError("Enter valid leave dates, type and reason (1–1000 characters).");
 const conn=await pool.getConnection();
 try {
  await conn.beginTransaction();
  const [staff]=await conn.execute<RowDataPacket[]>("SELECT id FROM employees WHERE user_id=? AND status='Active' FOR UPDATE",[userId]);
  if(!staff.length) throw new ValidationError("Active employee required.");
  const [overlap]=await conn.execute<RowDataPacket[]>("SELECT id FROM leaves WHERE employee_id=? AND start_date<=? AND end_date>=? AND COALESCE(status,'Submitted') NOT IN ('Cancelled','Rejected')",[staff[0].id,end_date,start_date]);
  if(overlap.length) throw new ValidationError("These dates overlap an existing leave application.");
  await conn.execute("INSERT INTO leaves(employee_id,leave_type,start_date,end_date,reason,status) VALUES(?,?,?,?,?,'Submitted')",[staff[0].id,leave_type,start_date,end_date,reason.trim()]);
  await conn.commit();
 } catch(error) {await conn.rollback();throw error;} finally {conn.release();}
}
export async function listSalaries(userId?:number,month="") {
 const [rows]=await pool.execute<SalaryRecord[]>(`SELECT s.*,e.full_name,e.employee_code FROM salaries s JOIN employees e ON e.id=s.employee_id WHERE (? IS NULL OR e.user_id=?) AND (?='' OR s.salary_month=?) ORDER BY s.salary_month DESC,e.full_name`,[userId??null,userId??null,month,month]);return rows;
}
export async function staffOptions(){const [rows]=await pool.execute<StaffOption[]>("SELECT id,full_name,employee_code,basic_salary FROM employees WHERE status='Active' ORDER BY full_name");return rows;}
export async function saveSalary(data:Record<string,unknown>){
 const id=Number(data.employee_id),month=data.salary_month;
 if(!Number.isSafeInteger(id)||id<=0||typeof month!=="string"||!validMonth(month)) throw new ValidationError("Select an employee and valid month.");
 const a=moneyCents(data.allowances),o=moneyCents(data.overtime),d=moneyCents(data.deductions);
 const conn=await pool.getConnection();
 try {await conn.beginTransaction();
 const [staff]=await conn.execute<RowDataPacket[]>("SELECT basic_salary FROM employees WHERE id=? AND status='Active' FOR UPDATE",[id]);
 if(!staff.length)throw new ValidationError("Active employee required.");
 const [existing]=await conn.execute<RowDataPacket[]>("SELECT basic_salary FROM salaries WHERE employee_id=? AND salary_month=? FOR UPDATE",[id,month]);
 const basic=moneyCents(String(existing[0]?.basic_salary??staff[0].basic_salary));
 const net=netCents(basic,a,o,d);
 await conn.execute(`INSERT INTO salaries(employee_id,salary_month,basic_salary,allowances,overtime,deductions,net_salary) VALUES(?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE allowances=?,overtime=?,deductions=?,net_salary=?`,[id,month,basic/100,a/100,o/100,d/100,net/100,a/100,o/100,d/100,net/100]);
 await conn.commit();}catch(error){await conn.rollback();throw error;}finally{conn.release();}
}
