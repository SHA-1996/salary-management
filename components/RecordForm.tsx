"use client";
import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { StaffOption } from "../lib/records";
const field="w-full rounded border border-gray-300 p-2 bg-white";
export default function RecordForm({kind,staff=[],month=""}:{kind:"leave"|"salary";staff?:StaffOption[];month?:string}){
 const router=useRouter();const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");
 async function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();const form=event.currentTarget;setBusy(true);setMessage("");try{
 const response=await fetch(kind==="leave"?"/api/leaves":"/api/salaries",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.fromEntries(new FormData(form)))});
 const result=await response.json();setMessage(result.message);if(response.ok){if(kind==="leave")form.reset();router.refresh();}
 }catch{setMessage("Unable to connect to server.");}finally{setBusy(false);}}
 return <form onSubmit={submit} className="rounded-xl bg-white border p-5 space-y-4"><h2 className="text-lg font-bold">{kind==="leave"?"Apply for leave":"Create or update monthly salary"}</h2>
 {kind==="leave"?<><label className="block">Leave type<select name="leave_type" className={field}>{["Annual Leave","Casual Leave","Medical Leave","Other"].map(t=><option key={t}>{t}</option>)}</select></label><div className="grid sm:grid-cols-2 gap-3"><label>Start date<input required type="date" name="start_date" className={field}/></label><label>End date<input required type="date" name="end_date" className={field}/></label></div><label className="block">Reason<textarea required maxLength={1000} name="reason" className={field}/></label><p className="text-sm text-gray-500">Applications are recorded as Submitted. Dates include weekends.</p></>:<><label className="block">Employee<select required name="employee_id" className={field}><option value="">Select employee</option>{staff.map(e=><option key={e.id} value={e.id}>{e.employee_code} — {e.full_name} (LKR {e.basic_salary})</option>)}</select></label><label className="block">Salary month<input required type="month" name="salary_month" defaultValue={month} className={field}/></label><div className="grid sm:grid-cols-3 gap-3">{["allowances","overtime","deductions"].map(n=><label key={n} className="capitalize">{n} (LKR)<input required type="number" min="0" max="9999999999.99" step="0.01" name={n} defaultValue="0" className={field}/></label>)}</div><p className="text-sm text-gray-500">Saving the same employee and month updates the existing record, preserving its original basic salary. Net = basic + allowances + overtime − deductions.</p></>}
 <button disabled={busy} className="rounded bg-blue-700 px-4 py-2 text-white disabled:opacity-50">{busy?"Saving...":"Save record"}</button><p role="status">{message}</p></form>;
}
