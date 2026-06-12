"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { cn, exportCSV } from "@/lib/utils";
import {
  MagnifyingGlass, Eye, ChatCircle, X,
  Star, CalendarBlank, CurrencyDollar, ShieldCheck, ShieldWarning,
  User, Phone, Envelope, FunnelSimple, CheckCircle, XCircle, FileText,
  DownloadSimple, IdentificationCard, CircleNotch, WarningCircle,
} from "@phosphor-icons/react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { users, bookings, type User as ApiUser, type Booking } from "@/lib/api";

// ─── Helpers ──────────────────────────────────────────────────────────────────

type LoyaltyTier = "Bronze" | "Silver" | "Gold" | "Platinum";

function getTier(bookingsCount: number): LoyaltyTier {
  if (bookingsCount >= 20) return "Platinum";
  if (bookingsCount >= 10) return "Gold";
  if (bookingsCount >= 5)  return "Silver";
  return "Bronze";
}

const TIER_STYLES: Record<LoyaltyTier, string> = {
  Bronze:   "bg-orange-100 text-orange-700 border border-orange-200",
  Silver:   "bg-gray-100 text-gray-600 border border-gray-200",
  Gold:     "bg-amber-100 text-amber-700 border border-amber-200",
  Platinum: "bg-violet-100 text-violet-700 border border-violet-200",
};

const AVATAR_COLORS = [
  "bg-violet-100 text-violet-700", "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",     "bg-sky-100 text-sky-700",
  "bg-teal-100 text-teal-700",     "bg-indigo-100 text-indigo-700",
  "bg-pink-100 text-pink-700",     "bg-orange-100 text-orange-700",
];

function getInitials(name: string) {
  return name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) || "?";
}

function avatarColor(id: string) {
  const n = id.charCodeAt(0) + id.charCodeAt(1);
  return AVATAR_COLORS[n % AVATAR_COLORS.length];
}

// ─── Customer Drawer ───────────────────────────────────────────────────────────

const PROFILE_TABS = ["Overview", "Bookings", "Documents", "Actions"];

function CustomerDrawer({ customer, onClose }: { customer: ApiUser; onClose: () => void }) {
  const [tab, setTab]             = useState("Overview");
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifyError, setVerifyError]     = useState("");
  const queryClient = useQueryClient();

  const tier = getTier(customer.bookings_count ?? 0);
  const initials = getInitials(customer.full_name);
  const color    = avatarColor(customer.id);

  // Load this customer's bookings when the Bookings tab is open
  const { data: custBookings, isLoading: bookingsLoading } = useQuery({
    queryKey: ["customer-bookings", customer.id],
    queryFn: () => bookings.list({ user: customer.id, page_size: "20" } as Record<string, string>),
    enabled: tab === "Bookings",
    staleTime: 30_000,
  });

  const verifyMutation = useMutation({
    mutationFn: (verified: boolean) =>
      users.update(customer.id, { license_verified: verified } as Partial<ApiUser>),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-customers"] });
      onClose();
    },
    onError: (e: Error) => setVerifyError(e.message),
  });

  const blacklistMutation = useMutation({
    mutationFn: (blacklisted: boolean) =>
      users.update(customer.id, { is_blacklisted: blacklisted } as Partial<ApiUser>),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-customers"] });
      onClose();
    },
    onError: (e: Error) => setVerifyError(e.message),
  });

  const licenseStatus: "verified" | "pending" | "none" = customer.license_verified
    ? "verified"
    : customer.license_number
    ? "pending"
    : "none";

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-[440px] bg-white border-l border-gray-200 shadow-2xl flex flex-col h-full overflow-y-auto">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
          <h2 className="font-display font-bold text-gray-900">Customer Profile</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors">
            <X size={15} className="text-gray-400" />
          </button>
        </div>

        {/* Avatar + info */}
        <div className="px-5 pt-6 pb-4 flex flex-col items-center text-center border-b border-gray-100">
          {customer.avatar_url ? (
            <div className="w-16 h-16 rounded-full overflow-hidden ring-2 ring-gray-200 mb-3">
              <Image src={customer.avatar_url} alt={customer.full_name} width={64} height={64} className="object-cover w-full h-full" />
            </div>
          ) : (
            <div className={`w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold mb-3 ${color}`}>
              {initials}
            </div>
          )}
          <h3 className="font-display font-bold text-gray-900 text-lg">{customer.full_name}</h3>
          <p className="text-sm text-gray-400 mt-0.5">{customer.email}</p>
          <div className="flex items-center gap-2 mt-3 flex-wrap justify-center">
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${TIER_STYLES[tier]}`}>
              <Star size={9} weight="fill" /> {tier}
            </span>
            <Badge variant={customer.is_blacklisted ? "danger" : customer.is_active ? "success" : "default"}>
              {customer.is_blacklisted ? "blacklisted" : customer.is_active ? "active" : "inactive"}
            </Badge>
            {licenseStatus === "verified" && (
              <Badge variant="success">License Verified</Badge>
            )}
            {licenseStatus === "pending" && (
              <Badge variant="warning">License Pending</Badge>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100 px-2 overflow-x-auto">
          {PROFILE_TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={cn(
                "px-4 py-3 text-xs font-medium border-b-2 transition-all whitespace-nowrap",
                tab === t ? "border-[#d4a234] text-amber-600" : "border-transparent text-gray-400 hover:text-gray-700"
              )}>
              {t}
            </button>
          ))}
        </div>

        <div className="p-5 flex-1 space-y-4">

          {/* ── Overview ── */}
          {tab === "Overview" && (
            <>
              <div className="space-y-2">
                <h4 className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">Contact Info</h4>
                <div className="space-y-2.5">
                  {[
                    { icon: Envelope,      label: customer.email },
                    { icon: Phone,         label: customer.phone || "No phone on file" },
                    { icon: CalendarBlank, label: `Member since ${new Date(customer.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" })}` },
                  ].map(({ icon: Icon, label }) => (
                    <div key={label} className="flex items-center gap-3 text-sm text-gray-600">
                      <Icon size={13} className="text-gray-400 flex-shrink-0" />
                      {label}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { label: "Total Spent",    value: `$${(customer.total_spent ?? 0).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`, icon: CurrencyDollar, color: "text-emerald-600" },
                  { label: "Bookings",       value: String(customer.bookings_count ?? 0),    icon: CalendarBlank,  color: "text-sky-600" },
                  { label: "Loyalty Points", value: customer.loyalty_points.toLocaleString(), icon: Star,           color: "text-amber-600" },
                  { label: "License",        value: licenseStatus === "verified" ? "Verified" : licenseStatus === "pending" ? "Pending" : "Not submitted",
                    icon: licenseStatus === "verified" ? ShieldCheck : ShieldWarning,
                    color: licenseStatus === "verified" ? "text-emerald-600" : "text-amber-600" },
                ].map(stat => (
                  <div key={stat.label} className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                    <stat.icon size={14} className={`mb-2 ${stat.color}`} />
                    <p className={`font-bold text-sm ${stat.color}`}>{stat.value}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">{stat.label}</p>
                  </div>
                ))}
              </div>

              {customer.license_number && (
                <div className="bg-gray-50 rounded-xl border border-gray-100 px-4 py-3 space-y-1 text-sm text-gray-600">
                  <div className="flex items-center gap-2 text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-2">
                    <IdentificationCard size={12} /> License Details
                  </div>
                  <p>Number: <span className="font-mono font-semibold text-gray-900">{customer.license_number}</span></p>
                  {customer.license_expiry && (
                    <p>Expires: <span className="font-semibold text-gray-900">{new Date(customer.license_expiry).toLocaleDateString("en-US", { dateStyle: "medium" })}</span></p>
                  )}
                </div>
              )}
            </>
          )}

          {/* ── Bookings ── */}
          {tab === "Bookings" && (
            <div className="space-y-2.5">
              {bookingsLoading ? (
                <div className="flex justify-center py-8">
                  <CircleNotch size={20} className="animate-spin text-gray-300" />
                </div>
              ) : (custBookings?.results ?? []).length === 0 ? (
                <div className="py-8 text-center text-gray-400 text-sm">No bookings yet.</div>
              ) : (
                (custBookings?.results ?? []).map((b: Booking) => (
                  <div key={b.id} className="bg-gray-50 rounded-xl p-3 border border-gray-100 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-bold text-[#d4a234]">#{String(b.id).slice(0, 8).toUpperCase()}</p>
                      <p className="text-sm font-medium text-gray-800 mt-0.5 truncate">{b.car?.name ?? "Car"}</p>
                      <p className="text-xs text-gray-400">
                        {new Date(b.pickup_date).toLocaleDateString()} — {new Date(b.return_date).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono font-semibold text-gray-900 text-sm">${Number(b.total_amount).toLocaleString()}</p>
                      <Badge variant={
                        b.status === "completed" ? "success" :
                        b.status === "cancelled" ? "danger" :
                        b.status === "active"    ? "warning" : "default"
                      } className="mt-1 capitalize">{b.status}</Badge>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ── Documents ── */}
          {tab === "Documents" && (
            <div className="space-y-3">
              {/* License photo */}
              <div>
                <h4 className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-2">Driver&apos;s License</h4>
                {customer.license_photo_url ? (
                  <div className="rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
                    <Image
                      src={customer.license_photo_url.startsWith("/media/") ? customer.license_photo_url : customer.license_photo_url}
                      alt="Driver's license"
                      width={400} height={240}
                      className="w-full h-auto object-contain"
                      unoptimized
                    />
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 h-24 flex flex-col items-center justify-center text-gray-400 gap-1">
                    <FileText size={20} />
                    <span className="text-xs">No license photo uploaded</span>
                  </div>
                )}
              </div>

              {/* Verification actions */}
              {licenseStatus === "pending" && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <h4 className="text-sm font-semibold text-amber-700 mb-3">Pending Verification</h4>
                  {verifyError && (
                    <p className="text-xs text-red-500 mb-2 bg-red-50 px-2 py-1.5 rounded-lg">{verifyError}</p>
                  )}
                  <div className="flex gap-2">
                    <Button variant="primary" size="sm" className="flex-1"
                      disabled={verifyMutation.isPending}
                      onClick={() => verifyMutation.mutate(true)}>
                      <CheckCircle size={12} /> Approve
                    </Button>
                    <Button variant="danger" size="sm" className="flex-1"
                      disabled={verifyMutation.isPending}
                      onClick={() => verifyMutation.mutate(false)}>
                      <XCircle size={12} /> Reject
                    </Button>
                  </div>
                </div>
              )}

              {licenseStatus === "verified" && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 flex items-center gap-2 text-sm text-emerald-700">
                  <ShieldCheck size={16} weight="fill" />
                  License verified
                </div>
              )}
            </div>
          )}

          {/* ── Actions ── */}
          {tab === "Actions" && (
            <div className="space-y-3">
              {verifyError && (
                <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  <WarningCircle size={13} /> {verifyError}
                </div>
              )}

              {!customer.license_verified && customer.license_number && (
                <div className="rounded-xl border border-gray-100 p-4 bg-gray-50 space-y-3">
                  <p className="text-sm font-semibold text-gray-700">License Verification</p>
                  <div className="flex gap-2">
                    <Button variant="primary" size="sm" className="flex-1" disabled={verifyMutation.isPending} onClick={() => verifyMutation.mutate(true)}>
                      <CheckCircle size={12} /> Verify License
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1" disabled={verifyMutation.isPending} onClick={() => verifyMutation.mutate(false)}>
                      <XCircle size={12} /> Reject
                    </Button>
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-gray-100 p-4 bg-gray-50 space-y-3">
                <p className="text-sm font-semibold text-gray-700">Account Status</p>
                {customer.is_blacklisted ? (
                  <Button variant="outline" size="sm" className="w-full" disabled={blacklistMutation.isPending} onClick={() => blacklistMutation.mutate(false)}>
                    <CheckCircle size={12} /> Remove Blacklist
                  </Button>
                ) : (
                  <Button variant="danger" size="sm" className="w-full" disabled={blacklistMutation.isPending} onClick={() => blacklistMutation.mutate(true)}>
                    <XCircle size={12} /> Blacklist Customer
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main page ─────────────────────────────────────────────────────────────────

export default function CustomersPage() {
  const router = useRouter();
  const [search, setSearch]               = useState("");
  const [tierFilter, setTierFilter]       = useState("All");
  const [licenseFilter, setLicenseFilter] = useState("All");
  const [page, setPage]                   = useState(1);
  const [selected, setSelected]           = useState<ApiUser | null>(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-customers", page, search, licenseFilter],
    queryFn: () => {
      const params: Record<string, string> = { role: "customer", page: String(page), page_size: "25" };
      if (search) params.search = search;
      if (licenseFilter === "Verified")   params.license_verified = "true";
      if (licenseFilter === "Unverified") params.license_verified = "false";
      if (licenseFilter === "Blacklisted") params.is_blacklisted = "true";
      return users.list(params);
    },
    staleTime: 30_000,
  });

  const allCustomers = data?.results ?? [];

  // Client-side tier filter (not a server param)
  const filtered = allCustomers.filter(c => {
    if (tierFilter === "All") return true;
    return getTier(c.bookings_count ?? 0) === tierFilter;
  });

  const totalCustomers = data?.count ?? 0;
  const totalPages     = data ? Math.ceil(data.count / 25) : 1;

  const verifiedCount    = allCustomers.filter(c => c.license_verified).length;
  const pendingCount     = allCustomers.filter(c => !c.license_verified && c.license_number).length;
  const blacklistedCount = allCustomers.filter(c => c.is_blacklisted).length;

  function handleExport() {
    exportCSV("customers.csv", allCustomers.map(c => ({
      ID: c.id, Name: c.full_name, Email: c.email, Phone: c.phone,
      Tier: getTier(c.bookings_count ?? 0),
      Bookings: c.bookings_count ?? 0,
      "Total Spent": `$${(c.total_spent ?? 0).toFixed(2)}`,
      "License Status": c.license_verified ? "Verified" : c.license_number ? "Pending" : "None",
      Status: c.is_blacklisted ? "blacklisted" : c.is_active ? "active" : "inactive",
      "Join Date": new Date(c.created_at).toLocaleDateString(),
      "Loyalty Points": c.loyalty_points,
    })));
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-gray-900 text-2xl">Customers</h1>
          <p className="text-sm text-gray-400 mt-1">
            {isLoading ? "Loading..." : `${totalCustomers.toLocaleString()} total customers`}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleExport} disabled={isLoading}>
          <DownloadSimple size={14} /> Export CSV
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total Customers",  value: totalCustomers,    icon: User,          color: "text-gray-900",    bg: "bg-gray-100" },
          { label: "Verified License", value: verifiedCount,     icon: ShieldCheck,   color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: "Pending Review",   value: pendingCount,      icon: ShieldWarning, color: "text-amber-600",   bg: "bg-amber-50" },
          { label: "Blacklisted",      value: blacklistedCount,  icon: XCircle,       color: "text-red-500",     bg: "bg-red-50" },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg ${s.bg} flex items-center justify-center flex-shrink-0`}>
              <s.icon size={18} className={s.color} />
            </div>
            <div>
              <p className={`font-display text-xl font-bold ${s.color}`}>
                {isLoading ? <span className="inline-block w-8 h-5 bg-gray-100 animate-pulse rounded" /> : s.value.toLocaleString()}
              </p>
              <p className="text-[10px] text-gray-400">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <MagnifyingGlass size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name, email or phone..."
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-amber-400" />
        </div>
        <div className="flex items-center gap-2">
          <FunnelSimple size={14} className="text-gray-400" />
          <select value={tierFilter} onChange={e => setTierFilter(e.target.value)}
            className="px-3 py-2.5 text-sm bg-white border border-gray-200 rounded-lg text-gray-700 focus:outline-none focus:ring-1 focus:ring-amber-400">
            {["All", "Bronze", "Silver", "Gold", "Platinum"].map(t => <option key={t}>{t}</option>)}
          </select>
          <select value={licenseFilter} onChange={e => { setLicenseFilter(e.target.value); setPage(1); }}
            className="px-3 py-2.5 text-sm bg-white border border-gray-200 rounded-lg text-gray-700 focus:outline-none focus:ring-1 focus:ring-amber-400">
            <option value="All">All Licenses</option>
            <option value="Verified">Verified</option>
            <option value="Unverified">Unverified</option>
            <option value="Blacklisted">Blacklisted</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                {["Customer", "Tier", "Bookings", "Total Spent", "License", "Status", "Actions"].map(h => (
                  <th key={h} className={`text-left ${h === "Customer" ? "px-5" : "px-4"} py-3 text-[10px] font-semibold text-gray-400 uppercase tracking-wide`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="border-b border-gray-50">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-gray-100 animate-pulse" />
                        <div className="space-y-1.5">
                          <div className="w-28 h-3 bg-gray-100 rounded animate-pulse" />
                          <div className="w-36 h-2.5 bg-gray-100 rounded animate-pulse" />
                        </div>
                      </div>
                    </td>
                    {Array.from({ length: 5 }).map((_, j) => (
                      <td key={j} className="px-4 py-3.5">
                        <div className="w-14 h-3 bg-gray-100 rounded animate-pulse" />
                      </td>
                    ))}
                    <td className="px-4 py-3.5">
                      <div className="w-16 h-3 bg-gray-100 rounded animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : isError ? (
                <tr><td colSpan={7} className="py-12 text-center text-red-500 text-sm">Failed to load customers.</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="py-14 text-center text-gray-400 text-sm">
                  <User size={28} className="mx-auto mb-2 text-gray-300" />
                  No customers found
                </td></tr>
              ) : (
                filtered.map((c, idx) => {
                  const tier    = getTier(c.bookings_count ?? 0);
                  const color   = avatarColor(c.id);
                  const initials = getInitials(c.full_name);
                  const licStatus = c.license_verified ? "verified" : c.license_number ? "pending" : "none";

                  return (
                    <tr key={c.id} onClick={() => setSelected(c)}
                      className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors cursor-pointer">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          {c.avatar_url ? (
                            <div className="w-8 h-8 rounded-full overflow-hidden ring-1 ring-gray-200 shrink-0">
                              <Image src={c.avatar_url} alt={c.full_name} width={32} height={32} className="object-cover w-full h-full" />
                            </div>
                          ) : (
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${color}`}>
                              {initials}
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-gray-800 text-sm">{c.full_name}</p>
                            <p className="text-[10px] text-gray-400">{c.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${TIER_STYLES[tier]}`}>
                          <Star size={8} weight="fill" /> {tier}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono font-semibold text-gray-700 text-sm">{c.bookings_count ?? 0}</td>
                      <td className="px-4 py-3.5 font-mono font-semibold text-gray-900 text-sm">
                        ${(c.total_spent ?? 0).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={licStatus === "verified" ? "success" : licStatus === "pending" ? "warning" : "default"}>
                          {licStatus}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={c.is_blacklisted ? "danger" : c.is_active ? "success" : "default"}>
                          {c.is_blacklisted ? "blacklisted" : c.is_active ? "active" : "inactive"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-0.5" onClick={e => e.stopPropagation()}>
                          <button onClick={() => setSelected(c)} title="View Profile"
                            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors">
                            <Eye size={14} />
                          </button>
                          <button onClick={() => router.push("/admin/chat")} title="Open Chat"
                            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-amber-600 transition-colors">
                            <ChatCircle size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100">
            <p className="text-xs text-gray-400">
              Page {page} of {totalPages} &middot; {totalCustomers.toLocaleString()} customers
            </p>
            <div className="flex items-center gap-1">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}
                className="px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                Previous
              </button>
              <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}
                className="px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {selected && <CustomerDrawer customer={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
