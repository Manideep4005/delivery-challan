import type { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: string | number;
  description?: string;
  icon: ReactNode;
  iconClassName?: string;
}

export default function StatCard({
  label,
  value,
  description,
  icon,
  iconClassName = "bg-blue-50 text-blue-600",
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <h3 className="mt-1.5 truncate text-xl font-bold tracking-tight text-slate-900">
            {value}
          </h3>
          {description && (
            <p className="mt-0.5 text-[11px] text-slate-400">{description}</p>
          )}
        </div>
        <div className={`shrink-0 rounded-lg p-2.5 ${iconClassName}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
