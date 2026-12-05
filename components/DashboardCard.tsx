import type { LucideIcon } from "lucide-react";

type DashboardCardProps = {
  title: string;
  value: string;
  icon: LucideIcon;
  color?: "blue" | "green" | "orange" | "purple";
};

export default function DashboardCard({
  title,
  value,
  icon: Icon,
  color = "blue",
}: DashboardCardProps) {

  const colors = {
    blue: "bg-blue-100 text-blue-700",
    green: "bg-green-100 text-green-700",
    orange: "bg-orange-100 text-orange-700",
    purple: "bg-purple-100 text-purple-700",
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">

      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colors[color]}`}>

        <Icon size={24} />

      </div>

      <p className="text-sm text-gray-500 mt-4">
        {title}
      </p>

      <h2 className="text-2xl font-bold text-gray-900 mt-2">
        {value}
      </h2>

    </div>
  );
}