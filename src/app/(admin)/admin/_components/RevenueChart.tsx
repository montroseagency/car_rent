"use client";

import { useState } from "react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { ChartLine } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { analytics } from "@/lib/api";

const PERIODS: { label: string; days: number }[] = [
  { label: "7d",  days: 7  },
  { label: "30d", days: 30 },
  { label: "90d", days: 90 },
];

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className="font-mono text-sm font-bold text-amber-600">${payload[0].value.toLocaleString()}</p>
    </div>
  );
};

export function RevenueChart() {
  const [periodIdx, setPeriodIdx] = useState(1);
  const { days } = PERIODS[periodIdx];

  const { data, isLoading } = useQuery({
    queryKey: ["analytics-revenue", days],
    queryFn: () => analytics.revenue({ period: "daily", days }),
    staleTime: 60_000,
  });

  const chartData = (data?.data ?? []).map(r => ({
    date: new Date(r.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    revenue: r.revenue,
  }));

  const hasData = chartData.length > 0;
  const totalRevenue = chartData.reduce((s, d) => s + d.revenue, 0);

  return (
    <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display font-bold text-gray-900 text-lg">Revenue Overview</h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Total: <span className="text-amber-600 font-mono font-semibold">${totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
          </p>
        </div>
        <div className="flex bg-gray-100 rounded-lg p-1 gap-1 border border-gray-200">
          {PERIODS.map((p, i) => (
            <button
              key={p.label}
              onClick={() => setPeriodIdx(i)}
              className={cn(
                "px-3 py-1 rounded-md text-xs font-semibold transition-all",
                periodIdx === i ? "bg-[#d4a234] text-white" : "text-gray-500 hover:text-gray-700"
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="h-[220px] flex items-center justify-center">
          <svg className="animate-spin h-5 w-5 text-amber-400" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
        </div>
      ) : !hasData ? (
        <div className="h-[220px] flex flex-col items-center justify-center gap-2">
          <ChartLine size={32} className="text-gray-200" weight="thin" />
          <p className="text-sm font-medium text-gray-300">No revenue data yet</p>
          <p className="text-xs text-gray-300">Bookings will appear here once confirmed</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#d4a234" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#d4a234" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#9ca3af" }} tickLine={false} axisLine={false} interval={days <= 7 ? 0 : 4} />
            <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} tickLine={false} axisLine={false} tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="revenue" stroke="#d4a234" strokeWidth={2} fill="url(#revenueGradient)" dot={false}
              activeDot={{ r: 4, fill: "#d4a234", stroke: "#fff", strokeWidth: 2 }} />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
