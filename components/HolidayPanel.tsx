"use client";
import { useState } from "react";
export default function HolidayPanel({year}:{year:string}){
 const [rows,setRows]=useState<{date:string;name:string}[]>([]);const [message,setMessage]=useState("");const [busy,setBusy]=useState(false);
 async function load(){setBusy(true);setRows([]);setMessage("");try{const response=await fetch(`/api/holidays?year=${year}`);const data=await response.json();if(!response.ok)throw new Error(data.message);setRows(data.holidays);setMessage(`${data.holidays.length} holidays returned for ${year}.`);}catch(error){setMessage(error instanceof Error?error.message:"Service unavailable.");}finally{setBusy(false);}}
 return <section className="rounded-xl border bg-white p-5 space-y-3"><h2 className="font-bold">Sri Lanka public holidays — {year}</h2><p className="text-sm">External API reference only. Not used to calculate salary or leave entitlements.</p><button onClick={load} disabled={busy} className="bg-blue-700 text-white rounded p-2">{busy?"Loading...":"Load public holidays"}</button><p role="status">{message}</p><ul>{rows.map((r,i)=><li key={i}>{r.date} — {r.name}</li>)}</ul></section>;
}
