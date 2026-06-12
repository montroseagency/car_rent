"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { bookings, type Booking } from "@/lib/api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { cn, exportCSV } from "@/lib/utils";
import Image from "next/image";
import {
  MagnifyingGlass, CalendarBlank, Eye, DownloadSimple,
  X, User, Car, CreditCard, Clock, CheckCircle, XCircle,
  ChatCircle, ArrowRight, DotsThreeVertical, IdentificationCard,
  Phone, ShieldCheck, ShieldSlash, Warning,
} from "@phosphor-icons/react";

const TABS = [
  { label: "All",       value: "all" },
  { label: "Pending",   value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Active",    value: "active" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

type BadgeVariant = "success" | "warning" | "info" | "default" | "danger";

const STATUS_BADGE: Record<string, BadgeVariant> = {
  active: "success", confirmed: "info", pending: "warning",
  completed: "default", cancelled: "danger",
};

const AVATAR_COLORS = [
  "bg-amber-100 text-amber-700",   "bg-violet-100 text-violet-700",
  "bg-rose-100 text-rose-700",     "bg-sky-100 text-sky-700",
  "bg-teal-100 text-teal-700",     "bg-indigo-100 text-indigo-700",
];

function fmt(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function initials(name: string) {
  return (name ?? "?").split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
}

// ── Booking Drawer ────────────────────────────────────────────────────────────

function BookingDrawer({ booking, onClose }: { booking: Booking; onClose: () => void }) {
  const router = useRouter();
  const qc = useQueryClient();
  const [actionError, setActionError] = useState("");

  const mutOpts = (status: string) => ({
    mutationFn: () => bookings.updateStatus(booking.id, status),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["bookings-list"] }); onClose(); },
    onError:   (e: Error) => setActionError(e.message),
  });

  const confirmMutation  = useMutation(mutOpts("confirmed"));
  const activateMutation = useMutation(mutOpts("active"));
  const completeMutation = useMutation(mutOpts("completed"));
  const cancelMutation   = useMutation({
    mutationFn: () => bookings.cancel(booking.id, "Cancelled by admin"),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["bookings-list"] }); onClose(); },
    onError:   (e: Error) => setActionError(e.message),
  });

  const isPending = confirmMutation.isPending || cancelMutation.isPending || activateMutation.isPending || completeMutation.isPending;

  const avatarIdx = (booking.user?.full_name ?? "").charCodeAt(0) % AVATAR_COLORS.length;
  const pickupDate = fmt(booking.pickup_date);
  const returnDate = fmt(booking.return_date);
  const createdDate = fmt(booking.created_at);

  const timeline = [
    { label: "Booking Created",   time: createdDate, done: true },
    { label: "Payment Received",  time: booking.payment_status === "paid" ? createdDate : "Pending", done: booking.payment_status === "paid" },
    { label: "Booking Confirmed", time: ["confirmed","active","completed"].includes(booking.status) ? createdDate : "Pending", done: ["confirmed","active","completed"].includes(booking.status) },
    { label: "Vehicle Picked Up", time: ["active","completed"].includes(booking.status) ? pickupDate : "Pending", done: ["active","completed"].includes(booking.status) },
    { label: "Vehicle Returned",  time: booking.actual_return_date ? fmt(booking.actual_return_date) : "Pending", done: booking.status === "completed" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-96 bg-white border-l border-gray-200 shadow-2xl flex flex-col h-full overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
          <div>
            <p className="font-mono text-sm font-bold text-[#d4a234]">#{String(booking.id).slice(0, 8).toUpperCase()}</p>
            <h2 className="font-display font-bold text-gray-900">Booking Details</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors">
            <X size={15} className="text-gray-400" />
          </button>
        </div>

        <div className="p-5 space-y-5 flex-1">
          <div className="flex items-center justify-between">
            <Badge variant={STATUS_BADGE[booking.status] ?? "default"}>{booking.status}</Badge>
            <span className="text-[10px] text-gray-400">{createdDate}</span>
          </div>

          {/* Pending alert banner */}
          {booking.status === "pending" && (
            <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-3.5">
              <Warning size={16} className="text-amber-500 flex-shrink-0 mt-0.5" weight="fill" />
              <div>
                <p className="text-xs font-semibold text-amber-800">Awaiting Review</p>
                <p className="text-[11px] text-amber-600 mt-0.5">Verify the customer's license before approving this booking.</p>
              </div>
            </div>
          )}

          {/* Customer */}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
            <div className="flex items-center gap-2 mb-3">
              <User size={13} className="text-gray-400" />
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">Customer</span>
            </div>
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${AVATAR_COLORS[avatarIdx]}`}>
                {initials(booking.user?.full_name ?? "?")}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 text-sm">{booking.user?.full_name ?? "—"}</p>
                <p className="text-xs text-gray-400">{booking.user?.email ?? "—"}</p>
                {booking.user?.phone && (
                  <div className="flex items-center gap-1 mt-0.5">
                    <Phone size={10} className="text-gray-400" />
                    <p className="text-[10px] text-gray-400">{booking.user.phone}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Driver's License */}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <IdentificationCard size={13} className="text-gray-400" />
                <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">Driver&apos;s License</span>
              </div>
              {booking.user?.license_verified ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                  <ShieldCheck size={10} weight="fill" /> Verified
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                  <ShieldSlash size={10} weight="fill" /> Unverified
                </span>
              )}
            </div>
            <div className="space-y-2 text-xs mb-3">
              <div className="flex justify-between">
                <span className="text-gray-400">License No.</span>
                <span className="font-mono font-semibold text-gray-800">{booking.user?.license_number ?? "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Expires</span>
                <span className="font-mono text-gray-600">{booking.user?.license_expiry ?? "—"}</span>
              </div>
            </div>
            {booking.user?.license_photo_url ? (
              <div className="relative w-full h-32 rounded-lg overflow-hidden border border-gray-200">
                <Image
                  src={booking.user.license_photo_url}
                  alt="Driver's license"
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
            ) : (
              <div className="w-full h-20 rounded-lg bg-gray-100 border border-dashed border-gray-200 flex items-center justify-center">
                <p className="text-[10px] text-gray-400">No license photo uploaded</p>
              </div>
            )}
          </div>

          {/* Vehicle */}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
            <div className="flex items-center gap-2 mb-3">
              <Car size={13} className="text-gray-400" />
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">Vehicle</span>
            </div>
            <div className="flex items-center gap-3">
              {booking.car?.images?.[0]
                ? <img src={booking.car.images[0]} alt={booking.car.name} className="w-16 h-10 object-cover rounded-lg" />
                : <div className="w-16 h-10 rounded-lg bg-gray-100 flex items-center justify-center"><Car size={16} className="text-gray-300" /></div>
              }
              <div>
                <p className="font-semibold text-gray-900 text-sm">{booking.car?.name ?? "—"}</p>
                <p className="text-xs text-gray-400">{booking.pickup_location}</p>
              </div>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
              <p className="text-[10px] text-gray-400 mb-1">Pickup</p>
              <p className="font-semibold text-gray-900 text-sm">{pickupDate}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
              <p className="text-[10px] text-gray-400 mb-1">Return</p>
              <p className="font-semibold text-gray-900 text-sm">{returnDate}</p>
            </div>
          </div>

          {/* Payment */}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
            <div className="flex items-center gap-2 mb-3">
              <CreditCard size={13} className="text-gray-400" />
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">Payment</span>
            </div>
            <div className="space-y-2 text-sm">
              {[
                { label: "Rental fee",      value: `$${Number(booking.total_amount).toLocaleString()}`,  bold: true },
                { label: "Deposit",         value: `$${Number(booking.deposit_amount).toLocaleString()}`, bold: false },
                { label: "Payment status",  value: booking.payment_status, colored: true },
                { label: "Duration",        value: `${booking.duration_days} day${booking.duration_days !== 1 ? "s" : ""}` },
              ].map(row => (
                <div key={row.label} className="flex justify-between">
                  <span className="text-gray-500">{row.label}</span>
                  <span className={cn("font-mono", row.bold ? "font-semibold text-gray-900" : "",
                    row.colored ? (booking.payment_status === "paid" ? "font-semibold text-emerald-600" : "font-semibold text-amber-600") : "text-gray-500")}>
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Timeline */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Clock size={13} className="text-gray-400" />
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">Timeline</span>
            </div>
            <div className="space-y-3">
              {timeline.map((t, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className={cn("w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0", t.done ? "bg-emerald-50" : "bg-gray-100")}>
                    {t.done ? <CheckCircle size={13} className="text-emerald-600" weight="fill" /> : <Clock size={11} className="text-gray-400" />}
                  </div>
                  <div className="flex-1">
                    <p className={cn("text-sm font-medium", t.done ? "text-gray-800" : "text-gray-300")}>{t.label}</p>
                    <p className="text-[10px] text-gray-400">{t.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {actionError && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{actionError}</p>
          )}
        </div>

        {/* Actions */}
        <div className="sticky bottom-0 bg-white border-t border-gray-100 p-4 space-y-2">
          {/* Pending: prominent approve / reject pair */}
          {booking.status === "pending" && (
            <div className="grid grid-cols-2 gap-2 mb-2">
              <button
                onClick={() => confirmMutation.mutate()}
                disabled={isPending}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors disabled:opacity-50"
              >
                <CheckCircle size={15} weight="fill" />
                Approve
              </button>
              <button
                onClick={() => cancelMutation.mutate()}
                disabled={isPending}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors disabled:opacity-50"
              >
                <XCircle size={15} weight="fill" />
                Reject
              </button>
            </div>
          )}

          <div className="flex gap-2">
            {booking.status === "confirmed" && (
              <Button variant="primary" size="sm" className="flex-1" onClick={() => activateMutation.mutate()} disabled={isPending}>
                <CheckCircle size={13} /> Mark Active
              </Button>
            )}
            {booking.status === "active" && (
              <Button variant="primary" size="sm" className="flex-1" onClick={() => completeMutation.mutate()} disabled={isPending}>
                <CheckCircle size={13} /> Complete
              </Button>
            )}
            <Button variant="outline" size="sm" className="flex-1" onClick={() => router.push("/admin/chat")}>
              <ChatCircle size={13} /> Chat
            </Button>
            {!["pending", "completed", "cancelled"].includes(booking.status) && (
              <Button variant="danger" size="sm" onClick={() => cancelMutation.mutate()} disabled={isPending}>
                <XCircle size={13} />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function BookingsPage() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab]             = useState("all");
  const [search, setSearch]                   = useState(searchParams.get("search") ?? "");
  const [dateFrom, setDateFrom]               = useState("");
  const [dateTo, setDateTo]                   = useState("");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  // Sync tab from URL (e.g. ?status=pending from dashboard alert)
  useEffect(() => {
    const s = searchParams.get("status");
    if (s && TABS.some(t => t.value === s)) setActiveTab(s);
  }, [searchParams]);

  const { data, isLoading } = useQuery({
    queryKey: ["bookings-list"],
    queryFn:  () => bookings.list({ ordering: "-created_at", page_size: "100" }),
    staleTime: 30_000,
  });

  const allBookings: Booking[] = data?.results ?? [];

  const filtered = allBookings.filter(b => {
    const matchTab    = activeTab === "all" || b.status === activeTab;
    const matchSearch = !search ||
      (b.user?.full_name ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (b.car?.name ?? "").toLowerCase().includes(search.toLowerCase()) ||
      String(b.id).toLowerCase().includes(search.toLowerCase());
    const matchFrom   = !dateFrom || b.pickup_date >= dateFrom;
    const matchTo     = !dateTo   || b.pickup_date <= dateTo;
    return matchTab && matchSearch && matchFrom && matchTo;
  });

  function handleExport() {
    exportCSV(`velox-bookings-${new Date().toISOString().split("T")[0]}.csv`,
      allBookings.map(b => ({
        id:               String(b.id).slice(0, 8).toUpperCase(),
        customer:         b.user?.full_name ?? "",
        email:            b.user?.email ?? "",
        vehicle:          b.car?.name ?? "",
        pickup_date:      b.pickup_date,
        return_date:      b.return_date,
        pickup_location:  b.pickup_location,
        return_location:  b.return_location,
        status:           b.status,
        payment_status:   b.payment_status,
        total_amount:     b.total_amount,
        duration_days:    b.duration_days,
        created_at:       b.created_at,
      }))
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-gray-900 text-2xl">Bookings</h1>
          <p className="text-sm text-gray-400 mt-1">Track and manage all vehicle reservations</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleExport}>
          <DownloadSimple size={14} /> Export CSV
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-gray-100 border border-gray-200 rounded-xl p-1 overflow-x-auto">
        {TABS.map(tab => {
          const count = tab.value === "all" ? allBookings.length : allBookings.filter(b => b.status === tab.value).length;
          return (
            <button key={tab.value} onClick={() => setActiveTab(tab.value)}
              className={cn("flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap",
                activeTab === tab.value ? "bg-[#d4a234] text-white shadow-sm" : "text-gray-500 hover:text-gray-800 hover:bg-white")}>
              {tab.label}
              <span className={cn("inline-flex items-center justify-center w-4 h-4 rounded-full text-[9px] font-bold",
                activeTab === tab.value ? "bg-white/25 text-white" : "bg-gray-200 text-gray-500")}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search + date filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <MagnifyingGlass size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by customer, ID or vehicle..."
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-amber-400" />
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <CalendarBlank size={15} />
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white text-gray-600 focus:outline-none focus:ring-1 focus:ring-amber-400" />
          <ArrowRight size={13} />
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white text-gray-600 focus:outline-none focus:ring-1 focus:ring-amber-400" />
          {(dateFrom || dateTo) && (
            <button onClick={() => { setDateFrom(""); setDateTo(""); }} className="text-gray-400 hover:text-gray-600">
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">
            {Array(5).fill(0).map((_, i) => <div key={i} className="h-12 rounded-lg bg-gray-100 animate-pulse" />)}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  {["Booking ID","Customer","Vehicle","Pickup","Return","Amount","Status","Actions"].map((h, i) => (
                    <th key={h} className={`text-left ${i === 0 ? "px-5" : "px-4"} py-3 text-[10px] font-semibold text-gray-400 uppercase tracking-wide`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((b, idx) => {
                  const avatarColor = AVATAR_COLORS[idx % AVATAR_COLORS.length];
                  const ini = initials(b.user?.full_name ?? "?");
                  const bookingId = `#${String(b.id).slice(0, 8).toUpperCase()}`;
                  return (
                    <tr key={b.id} onClick={() => setSelectedBooking(b)}
                      className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors cursor-pointer">
                      <td className="px-5 py-3.5">
                        <span className="font-mono text-sm font-bold text-[#d4a234]">{bookingId}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${avatarColor}`}>{ini}</div>
                          <div>
                            <p className="font-medium text-gray-800 text-sm">{b.user?.full_name ?? "—"}</p>
                            <p className="text-[10px] text-gray-400">{b.user?.email ?? "—"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          {b.car?.images?.[0]
                            ? <img src={b.car.images[0]} alt={b.car.name} className="w-8 h-5 object-cover rounded" />
                            : <div className="w-8 h-5 rounded bg-gray-100" />}
                          <span className="text-gray-600 text-xs">{b.car?.name ?? "—"}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5 text-gray-400 text-xs">
                          <CalendarBlank size={11} />{fmt(b.pickup_date)}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5 text-gray-400 text-xs">
                          <CalendarBlank size={11} />{fmt(b.return_date)}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-mono font-semibold text-gray-900 text-sm">${Number(b.total_amount).toLocaleString()}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={STATUS_BADGE[b.status] ?? "default"}>{b.status}</Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-0.5" onClick={e => e.stopPropagation()}>
                          <button onClick={() => setSelectedBooking(b)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors" title="View details">
                            <Eye size={14} />
                          </button>
                          <button className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors" title="More options">
                            <DotsThreeVertical size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!isLoading && filtered.length === 0 && (
          <div className="py-16 text-center">
            <CalendarBlank size={30} className="mx-auto mb-3 text-gray-300" />
            <p className="font-medium text-gray-400 text-sm">No bookings found</p>
            {(search || dateFrom || dateTo) && (
              <button onClick={() => { setSearch(""); setDateFrom(""); setDateTo(""); }}
                className="mt-2 text-xs text-amber-600 hover:text-amber-700 underline">
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>

      {selectedBooking && <BookingDrawer booking={selectedBooking} onClose={() => setSelectedBooking(null)} />}
    </div>
  );
}
