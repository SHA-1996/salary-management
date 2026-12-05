import { NextResponse } from "next/server";
import { getSession } from "../../../lib/session";
import { ValidationError } from "../../../lib/payroll-rules";
import pool from "../../../lib/mysql";
import type { RowDataPacket } from "mysql2";
import { submitLeave } from "../../../lib/records";
export async function POST(request: Request) {
 try {
 const session=await getSession();
 if(!session)return NextResponse.json({message:"Login required."},{status:401});
 const [users]=await pool.execute<RowDataPacket[]>("SELECT u.role,e.status FROM users u LEFT JOIN employees e ON e.user_id=u.id WHERE u.id=?",[session.userId]);
 if(users[0]?.role!=="employee" || users[0]?.status!=="Active")return NextResponse.json({message:"Access denied."},{status:403});
 const data=await request.json().catch(()=>null);
 if(!data || typeof data!=="object" || Array.isArray(data))return NextResponse.json({message:"Invalid request."},{status:400});
 await submitLeave(session.userId, data);
 return NextResponse.json({message:"Saved successfully."});
 } catch(error) {
 if(error instanceof ValidationError)return NextResponse.json({message:error.message},{status:400});
 console.error(error);return NextResponse.json({message:"Unable to save record."},{status:500});
 }
}
