"use client";

import { cn } from "@/lib/utils";
import {
  Bell, Car, CalendarCheck, Users, ChatCircle, ChartBar,
  House, Gear, SignOut, MagnifyingGlass,
} from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AdminAuthGuard } from "./_components/AdminAuthGuard";
import { useAuthStore } from "@/store/authStore";

const PUBLIC_PATHS = new Set(["/admin/login"]);

const NAV_ITEMS = [
  { icon: House,         label: "Dashboard", href: "/admin" },
  { icon: Car,           label: "Fleet",      href: "/admin/fleet" },
  { icon: CalendarCheck, label: "Bookings",   href: "/admin/bookings" },
  { icon: Users,         label: "Customers",  href: "/admin/customers" },
  { icon: ChatCircle,    label: "Live Chat",  href: "/admin/chat", badge: 3 },
  { icon: ChartBar,      label: "Analytics",  href: "/admin/analytics" },
];

const PAGE_TITLES: Record<string, string> = {
  "/admin":            "Dashboard",
  "/admin/fleet":      "Fleet Management",
  "/admin/bookings":   "Bookings",
  "/admin/customers":  "Customers",
  "/admin/chat":       "Live Chat",
  "/admin/analytics":  "Analytics",
};

function AdminLayoutInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router   = useRouter();
  const { user, logout } = useAuthStore();
  const pageTitle = PAGE_TITLES[pathname] ?? "Admin";

  const initials = user?.full_name
    ? user.full_name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
    : "AD";

  const handleLogout = async () => {
    await logout();
    router.push("/admin/login");
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* SIDEBAR */}
      <aside className="fixed left-0 top-0 w-64 bg-white border-r border-gray-200 flex flex-col h-full overflow-y-auto z-20">
        {/* Logo */}
        <div className="h-16 flex items-center px-5 border-b border-gray-200 gap-3 flex-shrink-0">
          <div className="w-8 h-8 bg-[#d4a234] rounded-lg flex items-center justify-center flex-shrink-0">
            <svg viewBox="0 0 20 20" fill="#fff" className="w-5 h-5">
              <path d="M17 8h-1.5l-1.8-3.6A2 2 0 0 0 11.9 3H8.1a2 2 0 0 0-1.8 1.4L4.5 8H3a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1h.2A2 2 0 0 0 5 13a2 2 0 0 0 1.8-1h6.4A2 2 0 0 0 15 13a2 2 0 0 0 1.8-1H17a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1zM7 12a1 1 0 1 1 0-2 1 1 0 0 1 0 2zm6 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2zM6.3 8l1.2-2.4A1 1 0 0 1 8.4 5h3.2a1 1 0 0 1 .9.6L13.7 8H6.3z" />
            </svg>
          </div>
          <span className="font-display font-bold text-gray-900 text-lg tracking-wide">VELOX</span>
          <span className="ml-auto inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-50 text-amber-600 border border-amber-200 uppercase tracking-wider">
            Admin
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-5 px-3 space-y-0.5">
          {NAV_ITEMS.map(({ icon: Icon, label, href, badge }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                  isActive
                    ? "bg-amber-50 text-amber-600 border border-amber-200"
                    : "text-gray-500 hover:text-gray-900 hover:bg-gray-100"
                )}
              >
                <Icon size={17} weight={isActive ? "fill" : "regular"} />
                <span className="flex-1">{label}</span>
                {badge && (
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#d4a234] text-white text-[10px] font-bold">
                    {badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom user section */}
        <div className="px-3 py-4 border-t border-gray-200 flex-shrink-0">
          <div className="flex items-center gap-3 px-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-[#d4a234] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-gray-900 text-sm font-semibold truncate">{user?.full_name ?? "Admin"}</p>
              <p className="text-gray-400 text-xs truncate">{user?.email ?? "admin@velox.com"}</p>
            </div>
          </div>
          <div className="flex gap-1.5">
            <button className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 text-xs font-medium transition-all">
              <Gear size={13} /> Settings
            </button>
            <button
              onClick={handleLogout}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 text-xs font-medium transition-all"
            >
              <SignOut size={13} /> Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN AREA */}
      <div className="flex-1 ml-64 flex flex-col h-screen">
        {/* TOP BAR */}
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6 sticky top-0 z-10 flex-shrink-0">
          <h1 className="font-display font-bold text-gray-900 text-xl">{pageTitle}</h1>

          <div className="flex items-center gap-3">
            <div className="relative hidden md:flex items-center">
              <MagnifyingGlass size={15} className="absolute left-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                className="pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg w-52 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-amber-400 transition-all placeholder:text-gray-400 text-gray-900"
              />
            </div>

            <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-800">
              <Bell size={19} />
              <span className="absolute top-1.5 right-1.5 w-3.5 h-3.5 bg-[#d4a234] text-white text-[8px] font-bold rounded-full flex items-center justify-center">
                5
              </span>
            </button>

            <div className="w-8 h-8 rounded-full bg-[#d4a234] flex items-center justify-center text-white text-xs font-bold cursor-pointer">
              {initials}
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (PUBLIC_PATHS.has(pathname)) {
    return <>{children}</>;
  }

  return (
    <AdminAuthGuard>
      <AdminLayoutInner>{children}</AdminLayoutInner>
    </AdminAuthGuard>
  );
}
