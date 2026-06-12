"use client";

import { Badge } from "@/components/ui/Badge";
import {
  ArrowUpRight, ArrowDownRight, Car, CheckCircle,
  ChatCircle, CurrencyDollar, WarningCircle, CalendarBlank,
  ArrowRight, Warning, Wrench, Users, Trophy,
} from "@phosphor-icons/react";
import Link from "next/link";
import { RevenueChart } from "./_components/RevenueChart";
import { useQuery } from "@tanstack/react-query";
import { analytics, bookings } from "@/lib/api";

const STATUS_BADGE: Record<string, "success" | "warning" | "info" | "default" | "danger"> = {
  active: "success", confirmed: "info", pending: "warning", completed: "default", cancelled: "danger",
};

const AVATAR_COLORS = [
  "bg-amber-100 text-amber-700", "bg-violet-100 text-violet-700", "bg-rose-100 text-rose-700",
  "bg-sky-100 text-sky-700",     "bg-teal-100 text-teal-700",     "bg-indigo-100 text-indigo-700",
];

function KpiSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm animate-pulse">
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-lg bg-gray-100" />
        <div className="w-16 h-4 rounded bg-gray-100" />
      </div>
      <div className="w-16 h-7 rounded bg-gray-100 mb-1" />
      <div className="w-24 h-3 rounded bg-gray-100" />
    </div>
  );
}

function RowSkeleton() {
  return <div className="h-12 rounded-lg bg-gray-100 animate-pulse" />;
}

export default function AdminDashboard() {
  const { data: overviewData, isLoading: kpiLoading } = useQuery({
    queryKey: ["analytics-overview"],
    queryFn:  () => analytics.overview(),
    staleTime: 30_000,
  });

  const { data: recentBookingsData, isLoading: bookingsLoading } = useQuery({
    queryKey: ["bookings-recent"],
    queryFn:  () => bookings.list({ ordering: "-created_at", page_size: "5" } as Record<string, string>),
    staleTime: 30_000,
  });

  const { data: customersData, isLoading: customersLoading } = useQuery({
    queryKey: ["analytics-customers"],
    queryFn:  () => analytics.customers(),
    staleTime: 60_000,
  });

  const kpis          = overviewData?.data;
  const recentBookings = recentBookingsData?.results ?? [];
  const topCustomers  = customersData?.data?.top_customers?.slice(0, 5) ?? [];

  // ── Trend helper ────────────────────────────────────────────────────────────
  function fmtTrend(pct: number | null | undefined): { label: string; up: boolean } {
    if (pct == null) return { label: "No prior data", up: true };
    const sign = pct >= 0 ? "+" : "";
    return { label: `${sign}${pct}% vs last month`, up: pct >= 0 };
  }

  const revTrend      = fmtTrend(kpis?.revenue_trend_pct);
  const bookingsTrend = fmtTrend(kpis?.bookings_trend_pct);

  const KPI_CARDS = [
    {
      label: "Revenue This Month",
      value: kpis ? `$${kpis.revenue_this_month.toLocaleString(undefined, { maximumFractionDigits: 0 })}` : "—",
      trend: revTrend.label, trendUp: revTrend.up,
      icon: CurrencyDollar, iconBg: "bg-emerald-50", iconColor: "text-emerald-600",
      trendColor: revTrend.up ? "text-emerald-600" : "text-red-500",
    },
    {
      label: "Active Rentals",
      value: kpis ? String(kpis.active_rentals) : "—",
      trend: bookingsTrend.label, trendUp: bookingsTrend.up,
      icon: Car, iconBg: "bg-amber-50", iconColor: "text-amber-600",
      trendColor: bookingsTrend.up ? "text-amber-600" : "text-red-500",
    },
    {
      label: "Available Cars",
      value: kpis ? String(kpis.fleet?.available ?? 0) : "—",
      trend: `${kpis?.total_cars ?? 0} total in fleet`, trendUp: true,
      icon: CheckCircle, iconBg: "bg-sky-50", iconColor: "text-sky-600", trendColor: "text-sky-600",
    },
    {
      label: "Pending Bookings",
      value: kpis ? String(kpis.pending_bookings) : "—",
      trend: kpis?.pending_bookings ? "Needs review" : "All clear", trendUp: (kpis?.pending_bookings ?? 0) === 0,
      icon: ChatCircle, iconBg: "bg-violet-50", iconColor: "text-violet-600",
      trendColor: (kpis?.pending_bookings ?? 0) > 0 ? "text-amber-500" : "text-violet-600",
    },
  ];

  // ── Fleet status bars ────────────────────────────────────────────────────────
  const total = kpis?.total_cars || 1;
  const FLEET_BARS = [
    { label: "Available",   count: kpis?.fleet?.available   ?? 0, bar: "bg-emerald-500", color: "text-emerald-600" },
    { label: "Rented",      count: kpis?.fleet?.rented      ?? 0, bar: "bg-amber-400",   color: "text-amber-600"   },
    { label: "Maintenance", count: kpis?.fleet?.maintenance ?? 0, bar: "bg-red-400",     color: "text-red-600"     },
    { label: "Retired",     count: kpis?.fleet?.retired     ?? 0, bar: "bg-gray-300",    color: "text-gray-500"    },
  ];

  // ── Real alerts ──────────────────────────────────────────────────────────────
  const alerts: { text: string; sub?: string; dot: string; href?: string; urgent?: boolean }[] = [];

  if ((kpis?.pending_bookings ?? 0) > 0) {
    alerts.push({
      text: `${kpis!.pending_bookings} booking${kpis!.pending_bookings > 1 ? "s" : ""} awaiting approval`,
      sub: "Review driver license before confirming",
      dot: "bg-amber-400", href: "/admin/bookings?status=pending", urgent: true,
    });
  }
  if ((kpis?.overdue_rentals ?? 0) > 0) {
    alerts.push({
      text: `${kpis!.overdue_rentals} vehicle${kpis!.overdue_rentals > 1 ? "s" : ""} overdue for return`,
      sub: "Return date has passed — follow up with customer",
      dot: "bg-red-500", href: "/admin/bookings?status=active", urgent: true,
    });
  }
  if ((kpis?.maintenance_cars ?? 0) > 0) {
    alerts.push({
      text: `${kpis!.maintenance_cars} car${kpis!.maintenance_cars > 1 ? "s" : ""} in maintenance`,
      sub: "Unavailable for booking until cleared",
      dot: "bg-orange-400", href: "/admin/fleet",
    });
  }
  if ((kpis?.fleet?.available ?? 0) > 0) {
    alerts.push({
      text: `${kpis!.fleet.available} car${kpis!.fleet.available > 1 ? "s" : ""} available for booking`,
      dot: "bg-emerald-500", href: "/admin/fleet",
    });
  }
  if (alerts.length === 0 && !kpiLoading) {
    alerts.push({ text: "Everything looks good", sub: "No issues detected", dot: "bg-emerald-500" });
  }

  const urgentCount = alerts.filter(a => a.urgent).length;

  return (
    <div className="space-y-6">
      {/* KPI ROW */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiLoading
          ? Array(4).fill(0).map((_, i) => <KpiSkeleton key={i} />)
          : KPI_CARDS.map((card) => {
              const Icon      = card.icon;
              const TrendIcon = card.trendUp ? ArrowUpRight : ArrowDownRight;
              return (
                <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-10 h-10 rounded-lg ${card.iconBg} flex items-center justify-center`}>
                      <Icon size={20} className={card.iconColor} weight="duotone" />
                    </div>
                    <span className={`flex items-center gap-0.5 text-xs font-semibold ${card.trendColor}`}>
                      <TrendIcon size={13} weight="bold" />
                      {card.trend}
                    </span>
                  </div>
                  <p className="font-display text-2xl font-bold text-gray-900 mb-1">{card.value}</p>
                  <p className="text-xs text-gray-400">{card.label}</p>
                </div>
              );
            })}
      </div>

      {/* REVENUE CHART + FLEET STATUS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <RevenueChart />
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
          <h2 className="font-display font-bold text-gray-900 text-base mb-0.5">Fleet Status</h2>
          <p className="text-xs text-gray-400 mb-5">Live breakdown · {kpis?.total_cars ?? "—"} cars total</p>
          <div className="space-y-4">
            {FLEET_BARS.map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`text-xs font-semibold ${item.color}`}>{item.label}</span>
                  <span className="text-xs font-bold text-gray-700 font-mono">
                    {item.count}
                    <span className="font-normal text-gray-400 ml-1">
                      ({Math.round((item.count / total) * 100)}%)
                    </span>
                  </span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${item.bar} rounded-full transition-all duration-500`}
                    style={{ width: `${Math.round((item.count / total) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 pt-4 border-t border-gray-100 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400 flex items-center gap-1.5">
                <Users size={11} /> Total Customers
              </span>
              <span className="font-bold text-gray-900 font-mono text-sm">{kpis?.total_customers ?? "—"}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400 flex items-center gap-1.5">
                <Warning size={11} className="text-red-400" /> Overdue Returns
              </span>
              <span className={`font-bold font-mono text-sm ${(kpis?.overdue_rentals ?? 0) > 0 ? "text-red-600" : "text-gray-900"}`}>
                {kpis?.overdue_rentals ?? "—"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* RECENT BOOKINGS + ALERTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Recent Bookings */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="font-display font-bold text-gray-900 text-base">Recent Bookings</h2>
            <Link href="/admin/bookings" className="flex items-center gap-1 text-xs text-[#d4a234] font-semibold hover:text-amber-600 transition-colors">
              View All <ArrowRight size={13} />
            </Link>
          </div>

          {bookingsLoading ? (
            <div className="p-5 space-y-3">
              {Array(5).fill(0).map((_, i) => <RowSkeleton key={i} />)}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    {["Customer", "Vehicle", "Dates", "Amount", "Status"].map((h, i) => (
                      <th key={h} className={`text-left ${i === 0 ? "px-5" : "px-4"} py-3 text-[10px] font-semibold text-gray-400 uppercase tracking-wide`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recentBookings.map((b, i) => {
                    const ini        = (b.user?.full_name ?? "?").split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();
                    const bookingRef = `#${String(b.id).slice(0, 8).toUpperCase()}`;
                    const pickup     = new Date(b.pickup_date).toLocaleDateString("en-US", { month: "short", day: "numeric" });
                    const ret        = new Date(b.return_date).toLocaleDateString("en-US", { month: "short", day: "numeric" });
                    const isOverdue  = b.status === "active" && new Date(b.return_date) < new Date();
                    return (
                      <tr key={b.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${AVATAR_COLORS[i % AVATAR_COLORS.length]}`}>
                              {ini}
                            </div>
                            <div>
                              <p className="font-medium text-gray-900 text-sm leading-tight">{b.user?.full_name ?? "—"}</p>
                              <p className="text-[10px] text-gray-400 font-mono">{bookingRef}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-gray-500 text-xs">{b.car?.name ?? "—"}</td>
                        <td className="px-4 py-3.5">
                          <div className={`flex items-center gap-1.5 text-xs ${isOverdue ? "text-red-500 font-semibold" : "text-gray-400"}`}>
                            <CalendarBlank size={11} />
                            {pickup} - {ret}
                            {isOverdue && <Warning size={11} weight="fill" />}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-mono font-semibold text-gray-900 text-sm">
                          ${Number(b.total_amount).toLocaleString()}
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge variant={STATUS_BADGE[b.status] ?? "default"}>{b.status}</Badge>
                        </td>
                      </tr>
                    );
                  })}
                  {recentBookings.length === 0 && (
                    <tr><td colSpan={5} className="px-5 py-10 text-center text-gray-400 text-sm">No bookings yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Alerts — all real */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-5">
            <WarningCircle size={18} className="text-[#d4a234]" weight="fill" />
            <h2 className="font-display font-bold text-gray-900 text-base">Alerts</h2>
            {urgentCount > 0 && (
              <span className="ml-auto inline-flex items-center justify-center w-5 h-5 rounded-full bg-red-50 text-red-500 text-[10px] font-bold border border-red-200">
                {urgentCount}
              </span>
            )}
          </div>

          {kpiLoading ? (
            <div className="space-y-3">{Array(3).fill(0).map((_, i) => <RowSkeleton key={i} />)}</div>
          ) : (
            <div className="space-y-4">
              {alerts.map((alert, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className={`mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${alert.dot}`} />
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm leading-snug ${alert.urgent ? "text-gray-800 font-medium" : "text-gray-600"}`}>
                      {alert.text}
                    </p>
                    {alert.sub && <p className="text-[10px] text-gray-400 mt-0.5">{alert.sub}</p>}
                    {alert.href && (
                      <Link href={alert.href} className="text-[10px] text-[#d4a234] font-semibold hover:text-amber-600 mt-0.5 inline-block">
                        View →
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* TOP CUSTOMERS */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Trophy size={16} className="text-[#d4a234]" weight="fill" />
            <h2 className="font-display font-bold text-gray-900 text-base">Top Customers by Revenue</h2>
          </div>
          <Link href="/admin/customers" className="flex items-center gap-1 text-xs text-[#d4a234] font-semibold hover:text-amber-600 transition-colors">
            All Customers <ArrowRight size={13} />
          </Link>
        </div>

        {customersLoading ? (
          <div className="p-5 space-y-3">{Array(5).fill(0).map((_, i) => <RowSkeleton key={i} />)}</div>
        ) : topCustomers.length === 0 ? (
          <div className="py-10 text-center">
            <Users size={28} className="mx-auto mb-2 text-gray-200" />
            <p className="text-sm text-gray-400">No completed bookings yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  {["#", "Customer", "Bookings", "Total Spent"].map((h, i) => (
                    <th key={h} className={`text-left ${i === 0 ? "px-5 w-10" : "px-4"} py-3 text-[10px] font-semibold text-gray-400 uppercase tracking-wide`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {topCustomers.map((c, i) => {
                  const ini = (c.user__full_name ?? "?").split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();
                  const medals = ["🥇", "🥈", "🥉"];
                  return (
                    <tr key={c.user__id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3.5">
                        <span className="text-sm font-bold text-gray-300 font-mono">
                          {i < 3 ? medals[i] : `#${i + 1}`}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${AVATAR_COLORS[i % AVATAR_COLORS.length]}`}>
                            {ini}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 text-sm">{c.user__full_name ?? "—"}</p>
                            <p className="text-[10px] text-gray-400">{c.user__email ?? "—"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-mono font-semibold text-gray-700 text-sm">{c.bookings}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-mono font-bold text-emerald-700 text-sm">
                          ${Number(c.total_spend).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
