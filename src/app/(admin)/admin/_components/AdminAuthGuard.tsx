"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/store/authStore"

const ADMIN_ROLES = new Set(["admin", "manager", "agent", "accountant"])

export function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { fetchMe, hydrate } = useAuthStore()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    // 1. No token at all → go to login immediately
    if (!hydrate()) {
      router.replace("/admin/login")
      return
    }

    // 2. User already verified in store (e.g. just came from login page)
    const existing = useAuthStore.getState().user
    if (existing && ADMIN_ROLES.has(existing.role)) {
      setReady(true)
      return
    }

    // 3. Token exists but no user yet → verify with API
    fetchMe().then(() => {
      const { user } = useAuthStore.getState()
      if (!user || !ADMIN_ROLES.has(user.role)) {
        router.replace("/admin/login")
      } else {
        setReady(true)
      }
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!ready) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#0e0c0a]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-[#d4a234] flex items-center justify-center">
            <svg viewBox="0 0 20 20" fill="#0e0c0a" className="w-6 h-6">
              <path d="M17 8h-1.5l-1.8-3.6A2 2 0 0 0 11.9 3H8.1a2 2 0 0 0-1.8 1.4L4.5 8H3a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1h.2A2 2 0 0 0 5 13a2 2 0 0 0 1.8-1h6.4A2 2 0 0 0 15 13a2 2 0 0 0 1.8-1H17a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1zM7 12a1 1 0 1 1 0-2 1 1 0 0 1 0 2zm6 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2zM6.3 8l1.2-2.4A1 1 0 0 1 8.4 5h3.2a1 1 0 0 1 .9.6L13.7 8H6.3z" />
            </svg>
          </div>
          <svg className="animate-spin h-5 w-5 text-[#d4a234]/50" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
