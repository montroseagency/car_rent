"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "motion/react"
import { EnvelopeSimple, Lock, Eye, EyeSlash, ArrowRight, WarningCircle } from "@phosphor-icons/react"
import { cn } from "@/lib/utils"
import { useAuthStore } from "@/store/authStore"
import { ApiError } from "@/lib/api"

export default function LoginForm() {
  const router = useRouter()
  const login = useAuthStore(s => s.login)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      await login(email, password)
      router.push("/admin")
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("Invalid email or password.")
      } else {
        setError("Something went wrong. Please try again.")
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      className="max-w-sm w-full"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      {/* Mobile logo */}
      <div className="flex items-center gap-2 mb-10 lg:hidden">
        <span className="w-8 h-8 bg-[#d4a234] rounded flex items-center justify-center">
          <svg viewBox="0 0 20 20" fill="#0e0c0a" className="w-5 h-5">
            <path d="M17 8h-1.5l-1.8-3.6A2 2 0 0 0 11.9 3H8.1a2 2 0 0 0-1.8 1.4L4.5 8H3a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1h.2A2 2 0 0 0 5 13a2 2 0 0 0 1.8-1h6.4A2 2 0 0 0 15 13a2 2 0 0 0 1.8-1H17a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1zM7 12a1 1 0 1 1 0-2 1 1 0 0 1 0 2zm6 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2zM6.3 8l1.2-2.4A1 1 0 0 1 8.4 5h3.2a1 1 0 0 1 .9.6L13.7 8H6.3z" />
          </svg>
        </span>
        <span className="font-display font-bold text-xl text-white tracking-tight">VELOX</span>
      </div>

      <h1 className="font-display text-3xl text-white font-bold">Welcome back</h1>
      <p className="text-white/50 text-sm mt-2 mb-8">Sign in to your admin account</p>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {/* Email field */}
        <div>
          <label className="block text-white/60 text-xs uppercase tracking-wide mb-2">
            Email address
          </label>
          <div
            className={cn(
              "relative flex items-center border rounded-lg bg-white/5 transition-colors",
              error ? "border-[#d4a234]/40" : "border-white/10 focus-within:border-[#d4a234]"
            )}
          >
            <EnvelopeSimple
              className="absolute left-4 text-white/30 w-4 h-4 pointer-events-none"
              weight="regular"
            />
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              placeholder="admin@velox.com"
              autoComplete="email"
              className="pl-12 pr-4 py-4 bg-transparent text-white placeholder-white/30 outline-none w-full text-sm"
            />
          </div>
        </div>

        {/* Password field */}
        <div>
          <label className="block text-white/60 text-xs uppercase tracking-wide mb-2">
            Password
          </label>
          <div
            className={cn(
              "relative flex items-center border rounded-lg bg-white/5 transition-colors",
              error ? "border-[#d4a234]/40" : "border-white/10 focus-within:border-[#d4a234]"
            )}
          >
            <Lock
              className="absolute left-4 text-white/30 w-4 h-4 pointer-events-none"
              weight="regular"
            />
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              autoComplete="current-password"
              className="pl-12 pr-12 py-4 bg-transparent text-white placeholder-white/30 outline-none w-full text-sm"
            />
            <button
              type="button"
              onClick={() => setShowPassword(v => !v)}
              className="absolute right-4 text-white/30 hover:text-white/70 transition-colors"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword
                ? <EyeSlash className="w-4 h-4" weight="regular" />
                : <Eye className="w-4 h-4" weight="regular" />
              }
            </button>
          </div>
        </div>

        {/* Error message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 text-amber-400 text-sm bg-[#d4a234]/10 border border-[#d4a234]/20 rounded-lg px-4 py-3"
          >
            <WarningCircle className="w-4 h-4 shrink-0" weight="fill" />
            <span>{error}</span>
          </motion.div>
        )}

        {/* Submit button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-[#d4a234] text-[#0e0c0a] font-bold rounded-lg flex items-center justify-center gap-2 hover:bg-[#e6b848] transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-1"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Signing in...
            </>
          ) : (
            <>
              Sign In
              <ArrowRight className="w-4 h-4" weight="bold" />
            </>
          )}
        </button>
      </form>

      {/* Back to website */}
      <div className="mt-8 text-center">
        <a
          href="/"
          className="text-white/30 hover:text-white text-sm transition-colors"
        >
          Back to website
        </a>
      </div>
    </motion.div>
  )
}
