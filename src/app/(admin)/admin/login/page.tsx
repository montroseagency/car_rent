import LoginForm from "./LoginForm"
import Image from "next/image"

export const metadata = { title: "Admin Login | VELOX" }

export default function AdminLoginPage() {
  return (
    <div className="min-h-[100dvh] bg-[#0e0c0a] flex">
      {/* Left side - branding (hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&q=90"
          fill
          className="object-cover"
          alt="Luxury car"
        />
        <div className="absolute inset-0 bg-[#0e0c0a]/65" />
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 bg-[#d4a234] rounded-lg flex items-center justify-center">
              <svg viewBox="0 0 20 20" fill="#0e0c0a" className="w-5 h-5">
                <path d="M17 8h-1.5l-1.8-3.6A2 2 0 0 0 11.9 3H8.1a2 2 0 0 0-1.8 1.4L4.5 8H3a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1h.2A2 2 0 0 0 5 13a2 2 0 0 0 1.8-1h6.4A2 2 0 0 0 15 13a2 2 0 0 0 1.8-1H17a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1zM7 12a1 1 0 1 1 0-2 1 1 0 0 1 0 2zm6 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2zM6.3 8l1.2-2.4A1 1 0 0 1 8.4 5h3.2a1 1 0 0 1 .9.6L13.7 8H6.3z" />
              </svg>
            </span>
            <span className="font-display font-bold text-xl text-white tracking-tight">VELOX</span>
          </div>
          {/* Bottom quote */}
          <div>
            <p className="text-[#d4a234]/60 text-xs uppercase tracking-widest mb-3">Admin Portal</p>
            <p className="text-white text-2xl font-display font-bold leading-tight">
              Manage your fleet.<br />Serve your clients.
            </p>
          </div>
        </div>
      </div>

      {/* Right side - login form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <LoginForm />
      </div>
    </div>
  )
}
