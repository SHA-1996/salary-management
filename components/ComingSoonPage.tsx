import { Suspense } from "react";
import { Construction } from "lucide-react";
import { requireRole } from "../lib/auth";
import DashboardLayout from "./DashboardLayout";

type ComingSoonProps = {
  title: string;
  role: "employee" | "admin";
};

async function ComingSoonContent({
  title,
  role,
}: ComingSoonProps) {

  const user = await requireRole(role);

  return (
    <DashboardLayout
      title={title}
      email={user.email}
      role={role}
    >

      <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">

        <Construction
          size={48}
          className="mx-auto text-blue-600 mb-5"
        />

        <h2 className="text-2xl font-bold text-blue-950">
          {title}
        </h2>

        <p className="text-gray-500 mt-3">
          This module will be developed in an upcoming lesson.
        </p>

      </div>

    </DashboardLayout>
  );
}

export default function ComingSoonPage(
  props: ComingSoonProps
) {
  return (
    <Suspense fallback={<p className="p-8">Loading...</p>}>
      <ComingSoonContent {...props} />
    </Suspense>
  );
}