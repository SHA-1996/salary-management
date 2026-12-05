import { NextResponse } from "next/server";
import { checkAdminAccess } from "../../../lib/api-auth";
export async function GET(request:Request){
 try {const denied=await checkAdminAccess();if(denied)return denied;
 const year=new URL(request.url).searchParams.get("year")||"";
 if(!/^20\d{2}$/.test(year))return NextResponse.json({message:"Choose a year from 2000 to 2099."},{status:400});
 const response=await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/LK`,{cache:"no-store",signal:AbortSignal.timeout(8000)});
 if(!response.ok)throw new Error("Holiday provider unavailable");
 const data=await response.json();if(!Array.isArray(data))throw new Error("Invalid provider response");
 return NextResponse.json({holidays:data.filter(r=>typeof r.date==="string"&&typeof r.name==="string").map(r=>({date:r.date,name:r.name}))});
 }catch{return NextResponse.json({message:"Holiday service unavailable. Reports remain usable."},{status:503});}
}
