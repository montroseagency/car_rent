"use client";

import { useState } from "react";
import {
  AreaChart, Area,
  BarChart, Bar,
  PieChart, Pie, Cell,
  LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { DownloadSimple, TrendUp } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { analytics } from "@/lib/api";

const REVENUE_FALLBACK = Array.from({ length: 30 }, (_, i) => {
  const d = new Date("2026-05-10");
  d.setDate(d.getDate() + i);
  const values = [12400,9800,14200,11600,13800,15200,10900,12700,14500,11200,16800,13400,15700,12100,17200,14800,11500,13200,16400,15100,12900,14700,16200,13600,15400,17800,12300,14100,16700,15900];
  return { date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }), revenue: values[i] };
});

const CATEGORY_DATA = [
  { name: "Luxury",  value: 38, color: "#d4a234" },
  { name: "Premium", value: 27, color: "#38bdf8" },
  { name: "SUV",     value: 22, color: "#34d399" },
  { name: "Economy", value: 13, color: "#a78bfa" },
];

const WEEKLY_BOOKINGS = [
  { week: "May 12", pending: 8,  confirmed: 18, active: 22, completed: 45 },
  { week: "May 19", pending: 10, confirmed: 22, active: 19, completed: 52 },
  { week: "May 26", pending: 6,  confirmed: 25, active: 28, completed: 48 },
  { week: "Jun 2",  pending: 12, confirmed: 20, active: 34, completed: 56 },
  { week: "Jun 9",  pending: 9,  confirmed: 28, active: 31, completed: 41 },
];

const TOP_CARS_FALLBACK = [
  { name: "BMW M5",             revenue: 18400 },
  { name: "Porsche 911",        revenue: 22800 },
  { name: "Ferrari Roma",       revenue: 28560 },
  { name: "Range Rover",        revenue: 15200 },
  { name: "Lamborghini Urus",   revenue: 31160 },
];

const TOP_CUSTOMERS_FALLBACK = [
  { name: "James Harrington", bookings: 31, spent: "$24,800", ltv: "$30,000", initials: "JH", color: "bg-indigo-100 text-indigo-700" },
  { name: "Isabelle Chen",    bookings: 28, spent: "$18,420", ltv: "$22,000", initials: "IC", color: "bg-violet-100 text-violet-700" },
  { name: "Marcus Okonkwo",   bookings: 14, spent: "$9,680",  ltv: "$12,000", initials: "MO", color: "bg-amber-100 text-amber-700" },
  { name: "Sofia Reyes",      bookings: 11, spent: "$7,340",  ltv: "$9,500",  initials: "SR", color: "bg-rose-100 text-rose-700" },
  { name: "Aisha Patel",      bookings: 4,  spent: "$2,560",  ltv: "$4,200",  initials: "AP", color: "bg-teal-100 text-teal-700" },
];

const RECENT_PAYMENTS = [
  { id: "#VLX-0094", customer: "Isabelle Chen",  amount: "$1,120", date: "Jun 7, 2026",  status: "paid"     as const },
  { id: "#VLX-0093", customer: "Marcus Okonkwo", amount: "$1,140", date: "Jun 6, 2026",  status: "paid"     as const },
  { id: "#VLX-0092", customer: "Sofia Reyes",    amount: "$2,100", date: "Jun 5, 2026",  status: "paid"     as const },
  { id: "#VLX-0091", customer: "Luca Ferrari",   amount: "$660",   date: "Jun 3, 2026",  status: "refunded" as const },
  { id: "#VLX-0090", customer: "Aisha Patel",    amount: "$640",   date: "Jun 8, 2026",  status: "pending"  as const },
];

const PERIODS = ["7d", "30d", "90d", "Year"];

const LightTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; dataKey: string; color: string }>; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3">
      <p className="text-[10px] text-gray-400 mb-1">{label}</p>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex justify-between gap-4 text-xs">
          <span style={{ color: p.color }} className="font-medium">{p.dataKey}</span>
          <span className="font-mono font-semibold text-gray-900">{typeof p.value === "number" && p.dataKey === "revenue" ? `$${p.value.toLocaleString()}` : p.value}</span>
        </div>
      ))}
    </div>
  );
};

const PieTooltipLight = ({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number }> }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3">
      <p className="text-xs text-gray-500">{payload[0].name}</p>
      <p className="font-mono font-bold text-gray-900">{payload[0].value}%</p>
    </div>
  );
};

const GRID_COLOR  = "rgba(0,0,0,0.06)";
const AXIS_TICK   = "#9ca3af";
const BAR_COLORS  = ["#d4a234", "#38bdf8", "#34d399", "#e5e7eb"];

export default function AnalyticsPage() {
  const [period, setPeriod] = useState("30d");

  const { data: revenueData } = useQuery({
    queryKey: ["analytics-revenue", period],
    queryFn: () => analytics.revenue({ period: "daily", days: period === "7d" ? 7 : period === "90d" ? 90 : 30 }),
    staleTime: 60_000,
  });

  const { data: fleetData } = useQuery({
    queryKey: ["analytics-fleet"],
    queryFn: () => analytics.fleet(),
    staleTime: 60_000,
  });

  const { data: customersData } = useQuery({
    queryKey: ["analytics-customers"],
    queryFn: () => analytics.customers(),
    staleTime: 60_000,
  });

  const chartRevenue = revenueData?.data?.map(r => ({
    date: new Date(r.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    revenue: r.revenue,
  })) ?? REVENUE_FALLBACK;

  const topCars = (fleetData?.data ?? [])
    .filter(c => (c.total_bookings ?? 0) > 0)
    .slice(0, 5)
    .map(c => ({ name: `${c.brand} ${c.model}`, revenue: c.daily_rate * (c.total_bookings ?? 0) }));

  const topCustomers = (customersData?.data?.top_customers ?? [])
    .slice(0, 5)
    .map((c, i) => ({
      name:     c.user__full_name,
      bookings: c.bookings,
      spent:    `$${c.total_spend.toLocaleString()}`,
      ltv:      `$${Math.round(c.total_spend * 1.2).toLocaleString()}`,
      initials: c.user__full_name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase(),
      color: ["bg-indigo-100 text-indigo-700","bg-violet-100 text-violet-700","bg-amber-100 text-amber-700","bg-rose-100 text-rose-700","bg-teal-100 text-teal-700"][i % 5],
    }));

  const displayRevenue   = period === "7d" ? chartRevenue.slice(-7) : period === "90d" ? chartRevenue : chartRevenue.slice(-30);
  const displayCars      = topCars.length > 0 ? topCars : TOP_CARS_FALLBACK;
  const displayCustomers = topCustomers.length > 0 ? topCustomers : TOP_CUSTOMERS_FALLBACK;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-gray-900 text-2xl">Analytics</h1>
          <p className="text-sm text-gray-400 mt-1">Revenue, bookings, and fleet performance insights</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-gray-100 border border-gray-200 rounded-xl p-1 gap-1">
            {PERIODS.map((p) => (
              <button key={p} onClick={() => setPeriod(p)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                  period === p ? "bg-[#d4a234] text-white shadow-sm" : "text-gray-500 hover:text-gray-800 hover:bg-white"
                )}>
                {p}
              </button>
            ))}
          </div>
          <Button variant="outline" size="sm">
            <DownloadSimple size={14} />
            Export
          </Button>
        </div>
      </div>

      {/* ROW 1: Revenue line chart + Donut */}
      <div className="grid grid-cols-3 gap-5">
        <div className="col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display font-bold text-gray-900">Revenue Trend</h2>
              <p className="text-xs text-gray-400 mt-0.5">Daily revenue for selected period</p>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-600 text-sm font-semibold">
              <TrendUp size={15} />
              +14.2%
            </div>
          </div>
          <ResponsiveContainer width="100%" height={210}>
            <LineChart data={displayRevenue} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: AXIS_TICK }} tickLine={false} axisLine={false} interval={period === "7d" ? 0 : 4} />
              <YAxis tick={{ fontSize: 10, fill: AXIS_TICK }} tickLine={false} axisLine={false} tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<LightTooltip />} />
              <Line type="monotone" dataKey="revenue" stroke="#d4a234" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: "#d4a234", stroke: "#fff", strokeWidth: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h2 className="font-display font-bold text-gray-900 mb-0.5">Revenue by Category</h2>
          <p className="text-xs text-gray-400 mb-5">Fleet segment breakdown</p>
          <ResponsiveContainer width="100%" height={150}>
            <PieChart>
              <Pie data={CATEGORY_DATA} cx="50%" cy="50%" innerRadius={44} outerRadius={66} paddingAngle={3} dataKey="value">
                {CATEGORY_DATA.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip content={<PieTooltipLight />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {CATEGORY_DATA.map((cat) => (
              <div key={cat.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: cat.color }} />
                  <span className="text-gray-500">{cat.name}</span>
                </div>
                <span className="font-semibold text-gray-700">{cat.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ROW 2: Stacked bar + Top cars */}
      <div className="grid grid-cols-3 gap-5">
        <div className="col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h2 className="font-display font-bold text-gray-900 mb-0.5">Booking Analytics</h2>
          <p className="text-xs text-gray-400 mb-5">Weekly bookings by status</p>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={WEEKLY_BOOKINGS} margin={{ top: 5, right: 5, left: 0, bottom: 5 }} barSize={16}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} vertical={false} />
              <XAxis dataKey="week" tick={{ fontSize: 10, fill: AXIS_TICK }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fill: AXIS_TICK }} tickLine={false} axisLine={false} />
              <Tooltip content={<LightTooltip />} />
              <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: 10, paddingTop: 12, color: "#9ca3af" }} />
              <Bar dataKey="pending"   stackId="a" fill={BAR_COLORS[0]} name="pending"   radius={[0,0,0,0]} />
              <Bar dataKey="confirmed" stackId="a" fill={BAR_COLORS[1]} name="confirmed" />
              <Bar dataKey="active"    stackId="a" fill={BAR_COLORS[2]} name="active" />
              <Bar dataKey="completed" stackId="a" fill={BAR_COLORS[3]} name="completed" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h2 className="font-display font-bold text-gray-900 mb-0.5">Top Cars by Revenue</h2>
          <p className="text-xs text-gray-400 mb-5">Fleet performance ranking</p>
          <div className="space-y-3.5">
            {displayCars.sort((a, b) => b.revenue - a.revenue).map((car, i) => {
              const max = displayCars.reduce((m, c) => Math.max(m, c.revenue), 0);
              const pct = Math.round((car.revenue / max) * 100);
              const barColors = ["#d4a234","#38bdf8","#34d399","#a78bfa","#94a3b8"];
              return (
                <div key={car.name}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-gray-600 font-medium truncate">{car.name}</span>
                    <span className="font-mono text-xs font-semibold text-gray-800 ml-2">${(car.revenue/1000).toFixed(1)}k</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, background: barColors[i % barColors.length] }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ROW 3: Top customers + Recent payments */}
      <div className="grid grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-display font-bold text-gray-900">Top Customers</h2>
            <p className="text-xs text-gray-400 mt-0.5">By lifetime value</p>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                {["Customer","Bookings","Spent","LTV"].map(h => (
                  <th key={h} className={`text-left ${h==="Customer"?"px-5":"px-4"} py-3 text-[10px] font-semibold text-gray-400 uppercase tracking-wide`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayCustomers.map((c) => (
                <tr key={c.name} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${c.color}`}>{c.initials}</div>
                      <span className="font-medium text-gray-700 text-xs">{c.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold text-gray-500 text-xs">{c.bookings}</td>
                  <td className="px-4 py-3 font-mono font-semibold text-gray-800 text-xs">{c.spent}</td>
                  <td className="px-4 py-3 font-mono font-semibold text-emerald-600 text-xs">{c.ltv}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-display font-bold text-gray-900">Recent Payments</h2>
            <p className="text-xs text-gray-400 mt-0.5">Latest transaction activity</p>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                {["Booking","Customer","Amount","Status"].map(h => (
                  <th key={h} className={`text-left ${h==="Booking"?"px-5":"px-4"} py-3 text-[10px] font-semibold text-gray-400 uppercase tracking-wide`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {RECENT_PAYMENTS.map((p) => (
                <tr key={p.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3">
                    <p className="font-mono text-xs font-bold text-[#d4a234]">{p.id}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">{p.date}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-600 font-medium text-xs">{p.customer}</td>
                  <td className="px-4 py-3 font-mono font-semibold text-gray-900 text-xs">{p.amount}</td>
                  <td className="px-4 py-3">
                    <span className={cn(
                      "inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide border",
                      p.status === "paid"     && "bg-emerald-50 text-emerald-700 border-emerald-200",
                      p.status === "pending"  && "bg-amber-50 text-amber-700 border-amber-200",
                      p.status === "refunded" && "bg-sky-50 text-sky-700 border-sky-200",
                    )}>{p.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
