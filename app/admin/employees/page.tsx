import { Suspense } from "react";
import { requireRole } from "../../../lib/auth";
import DashboardLayout from "../../../components/DashboardLayout";
import EmployeeManagement from "../../../components/employees/EmployeeManagement";
async function Content(){const user=await requireRole("admin");return <DashboardLayout title="Employees" email={user.email} role="admin"><EmployeeManagement/></DashboardLayout>;}
export default function Page(){return <Suspense fallback={<p>Loading employees...</p>}><Content/></Suspense>;}
