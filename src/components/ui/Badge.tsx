import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "danger" | "info" | "outline";
  className?: string;
}

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide rounded",
        variant === "default" && "bg-gray-100 text-gray-500 border border-gray-200",
        variant === "success" && "bg-emerald-50 text-emerald-700 border border-emerald-200",
        variant === "warning" && "bg-amber-50 text-amber-700 border border-amber-200",
        variant === "danger"  && "bg-red-50 text-red-600 border border-red-200",
        variant === "info"    && "bg-sky-50 text-sky-700 border border-sky-200",
        variant === "outline" && "border border-gray-300 text-gray-500 bg-transparent",
        className
      )}
    >
      {children}
    </span>
  );
}

export function StatusDot({ status }: { status: "available" | "rented" | "maintenance" | "retired" }) {
  const map = {
    available:   "bg-emerald-500",
    rented:      "bg-amber-500",
    maintenance: "bg-sky-500",
    retired:     "bg-gray-300",
  };
  return (
    <span className={cn("inline-block w-2 h-2 rounded-full", map[status])} />
  );
}
