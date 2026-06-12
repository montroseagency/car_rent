"use client";

import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import {
  Car, List, X, Eye, EyeSlash, CircleNotch,
  SignOut, UserCircle, CalendarBlank, WarningCircle, CaretDown,
} from "@phosphor-icons/react";
import { auth, type User } from "@/lib/api";

const navLinks = [
  { label: "Fleet",   href: "/fleet" },
  { label: "Pricing", href: "/pricing" },
  { label: "About",   href: "/about" },
];

// ─── Auth Modal ───────────────────────────────────────────────────────────────

function AuthModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: (user: User) => void }) {
  const [mode, setMode]         = useState<"signin" | "signup">("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "signin") {
        await auth.login(email, password);
      } else {
        await auth.register({ full_name: fullName, email, password, password2: password });
      }
      const me = await auth.me();
      onSuccess(me);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 8 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-sm bg-[#0e0c0a] border border-[rgba(240,233,220,0.1)] rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-4 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-7 h-7 bg-[#d4a234] rounded-lg flex items-center justify-center">
                <Car weight="fill" className="w-3.5 h-3.5 text-[#0e0c0a]" />
              </span>
              <span className="font-display font-bold text-[#f0e9dc] text-base">VELOX</span>
            </div>
            <h2 className="font-display font-bold text-[#f0e9dc] text-xl">
              {mode === "signin" ? "Welcome back" : "Create account"}
            </h2>
            <p className="text-[#9a9082] text-sm mt-1">
              {mode === "signin" ? "Sign in to book a car or view your trips" : "Join VELOX to start renting"}
            </p>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-lg bg-[rgba(240,233,220,0.06)] hover:bg-[rgba(240,233,220,0.12)] flex items-center justify-center transition-colors flex-shrink-0">
            <X size={13} className="text-[#9a9082]" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex mx-6 mb-5 bg-[rgba(240,233,220,0.05)] rounded-xl p-1">
          {(["signin", "signup"] as const).map(m => (
            <button key={m} onClick={() => { setMode(m); setError(""); }}
              className={cn(
                "flex-1 py-2 text-xs font-semibold rounded-lg transition-all",
                mode === m ? "bg-[#d4a234] text-[#0e0c0a]" : "text-[#9a9082] hover:text-[#f0e9dc]"
              )}>
              {m === "signin" ? "Sign In" : "Sign Up"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="px-6 pb-6 space-y-3">
          {mode === "signup" && (
            <div>
              <label className="block text-xs font-semibold text-[#9a9082] mb-1.5 uppercase tracking-wide">Full Name</label>
              <input
                required
                type="text"
                placeholder="John Smith"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[rgba(240,233,220,0.06)] border border-[rgba(240,233,220,0.1)] rounded-xl text-[#f0e9dc] placeholder-[#4a4540] focus:outline-none focus:border-[#d4a234]/60 focus:ring-1 focus:ring-[#d4a234]/30 transition-all"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#9a9082] mb-1.5 uppercase tracking-wide">Email</label>
            <input
              required
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[rgba(240,233,220,0.06)] border border-[rgba(240,233,220,0.1)] rounded-xl text-[#f0e9dc] placeholder-[#4a4540] focus:outline-none focus:border-[#d4a234]/60 focus:ring-1 focus:ring-[#d4a234]/30 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#9a9082] mb-1.5 uppercase tracking-wide">
              Password {mode === "signup" && <span className="font-normal normal-case text-[#4a4540]">(min. 8 chars)</span>}
            </label>
            <div className="relative">
              <input
                required
                minLength={mode === "signup" ? 8 : undefined}
                type={showPass ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 pr-10 text-sm bg-[rgba(240,233,220,0.06)] border border-[rgba(240,233,220,0.1)] rounded-xl text-[#f0e9dc] placeholder-[#4a4540] focus:outline-none focus:border-[#d4a234]/60 focus:ring-1 focus:ring-[#d4a234]/30 transition-all"
              />
              <button type="button" onClick={() => setShowPass(s => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4a4540] hover:text-[#9a9082] transition-colors">
                {showPass ? <EyeSlash size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3.5 py-2.5">
              <WarningCircle size={13} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-1 py-3 bg-[#d4a234] hover:bg-[#b88a28] text-[#0e0c0a] text-sm font-bold rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading && <CircleNotch size={14} className="animate-spin" />}
            {mode === "signin" ? "Sign In" : "Create Account"}
          </button>

          <p className="text-center text-xs text-[#4a4540]">
            {mode === "signin" ? "Don't have an account? " : "Already have an account? "}
            <button type="button" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(""); }}
              className="text-[#d4a234] hover:text-[#f0e9dc] font-medium transition-colors">
              {mode === "signin" ? "Sign up" : "Sign in"}
            </button>
          </p>
        </form>
      </motion.div>
    </div>
  );
}

// ─── User Menu Dropdown ───────────────────────────────────────────────────────

function UserMenu({ user, onSignOut }: { user: User; onSignOut: () => void }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const initials = user.full_name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[rgba(240,233,220,0.06)] hover:bg-[rgba(240,233,220,0.12)] border border-[rgba(240,233,220,0.08)] transition-all text-sm font-medium text-[#f0e9dc]"
      >
        <span className="w-6 h-6 rounded-full bg-[#d4a234] text-[#0e0c0a] flex items-center justify-center text-[10px] font-bold shrink-0">
          {initials}
        </span>
        <span className="max-w-[96px] truncate">{user.full_name.split(" ")[0]}</span>
        <CaretDown size={11} className={cn("text-[#9a9082] transition-transform", open && "rotate-180")} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.12 }}
            className="absolute right-0 top-full mt-2 w-52 bg-[#1a1714] border border-[rgba(240,233,220,0.1)] rounded-xl shadow-2xl overflow-hidden z-50"
          >
            <div className="px-4 py-3 border-b border-[rgba(240,233,220,0.07)]">
              <p className="text-sm font-semibold text-[#f0e9dc] truncate">{user.full_name}</p>
              <p className="text-xs text-[#4a4540] truncate">{user.email}</p>
            </div>
            <div className="py-1.5">
              <button
                onClick={() => { setOpen(false); router.push("/fleet"); }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-[#9a9082] hover:text-[#f0e9dc] hover:bg-[rgba(240,233,220,0.05)] transition-colors"
              >
                <CalendarBlank size={14} className="shrink-0" /> My Bookings
              </button>
              <button
                onClick={() => { setOpen(false); router.push("/fleet"); }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-[#9a9082] hover:text-[#f0e9dc] hover:bg-[rgba(240,233,220,0.05)] transition-colors"
              >
                <UserCircle size={14} className="shrink-0" /> My Profile
              </button>
              <div className="border-t border-[rgba(240,233,220,0.07)] mt-1 pt-1">
                <button
                  onClick={async () => { setOpen(false); await auth.logout(); onSignOut(); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/5 transition-colors"
                >
                  <SignOut size={14} className="shrink-0" /> Sign Out
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Navbar ───────────────────────────────────────────────────────────────────

export function Navbar({ transparent = false }: { transparent?: boolean }) {
  const [scrolled, setScrolled]       = useState(false);
  const [mobileOpen, setMobileOpen]   = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const pathname = usePathname();

  // Scroll listener for transparent mode
  useEffect(() => {
    if (!transparent) return;
    const handler = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, [transparent]);

  // Check auth state on mount
  useEffect(() => {
    if (auth.isAuthenticated()) {
      auth.me().then(me => {
        // Don't show customer header for staff - they use the admin panel
        if (me.role === "customer") setCurrentUser(me);
      }).catch(() => {});
    }
  }, []);

  const isFloating = transparent && !scrolled;

  function handleSignOut() {
    setCurrentUser(null);
  }

  return (
    <>
      <nav className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
        isFloating
          ? "bg-transparent"
          : "bg-[#0e0c0a]/90 backdrop-blur-xl border-b border-[rgba(240,233,220,0.06)]"
      )}>
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 h-[68px] flex items-center justify-between gap-8">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <span className="w-8 h-8 bg-[#d4a234] rounded-lg flex items-center justify-center group-hover:bg-[#b88a28] transition-colors">
              <Car weight="fill" className="w-4.5 h-4.5 text-[#0e0c0a]" />
            </span>
            <span className="font-display font-bold text-lg tracking-tight text-[#f0e9dc]">VELOX</span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link key={link.href} href={link.href}
                className={cn(
                  "px-4 py-2 text-sm font-medium rounded-lg transition-colors",
                  pathname === link.href
                    ? "text-[#d4a234]"
                    : "text-[#9a9082] hover:text-[#f0e9dc] hover:bg-[rgba(240,233,220,0.05)]"
                )}>
                {link.label}
              </Link>
            ))}
          </div>

          {/* Desktop CTAs */}
          <div className="hidden md:flex items-center gap-3">
            {currentUser ? (
              <UserMenu user={currentUser} onSignOut={handleSignOut} />
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="text-sm font-medium text-[#9a9082] hover:text-[#f0e9dc] transition-colors px-4 py-2 rounded-lg hover:bg-[rgba(240,233,220,0.05)]"
              >
                Sign In
              </button>
            )}
            <Link href="/fleet"
              className="bg-[#d4a234] hover:bg-[#b88a28] text-[#0e0c0a] px-5 py-2.5 rounded-xl text-sm font-bold transition-colors active:scale-95">
              Book Now
            </Link>
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden text-[#9a9082] hover:text-[#f0e9dc] p-1 transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <List className="w-6 h-6" />}
          </button>
        </div>
      </nav>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-[#0e0c0a] flex flex-col pt-[68px]">
          <div className="flex flex-col p-6 gap-1">
            {navLinks.map(link => (
              <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)}
                className={cn(
                  "py-4 text-2xl font-display font-semibold border-b border-[rgba(240,233,220,0.06)]",
                  pathname === link.href ? "text-[#d4a234]" : "text-[#f0e9dc]"
                )}>
                {link.label}
              </Link>
            ))}
            <div className="pt-6 flex flex-col gap-3">
              {currentUser ? (
                <>
                  <div className="flex items-center gap-3 px-4 py-3 bg-[rgba(240,233,220,0.05)] rounded-xl">
                    <span className="w-9 h-9 rounded-full bg-[#d4a234] text-[#0e0c0a] flex items-center justify-center text-sm font-bold shrink-0">
                      {currentUser.full_name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#f0e9dc]">{currentUser.full_name}</p>
                      <p className="text-xs text-[#4a4540]">{currentUser.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={async () => { setMobileOpen(false); await auth.logout(); handleSignOut(); }}
                    className="w-full py-3.5 text-base font-medium text-red-400 border border-red-500/20 rounded-xl hover:bg-red-500/5 transition-colors flex items-center justify-center gap-2"
                  >
                    <SignOut size={16} /> Sign Out
                  </button>
                </>
              ) : (
                <button
                  onClick={() => { setMobileOpen(false); setShowAuthModal(true); }}
                  className="w-full py-3.5 text-base font-medium text-[#9a9082] border border-[rgba(240,233,220,0.1)] rounded-xl hover:border-[rgba(240,233,220,0.25)] transition-colors"
                >
                  Sign In
                </button>
              )}
              <Link href="/fleet" onClick={() => setMobileOpen(false)}
                className="w-full bg-[#d4a234] hover:bg-[#b88a28] text-[#0e0c0a] py-3.5 rounded-xl text-base font-bold text-center transition-colors">
                Book Now
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Auth Modal */}
      <AnimatePresence>
        {showAuthModal && (
          <AuthModal
            onClose={() => setShowAuthModal(false)}
            onSuccess={user => { setCurrentUser(user); setShowAuthModal(false); }}
          />
        )}
      </AnimatePresence>
    </>
  );
}
