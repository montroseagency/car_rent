"use client"

import Image from "next/image"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { motion, useReducedMotion } from "motion/react"
import { MapPin, CalendarBlank, ArrowRight } from "@phosphor-icons/react"

function BookingBar() {
  const router = useRouter()
  const [location, setLocation]     = useState("")
  const [pickDate, setPickDate]     = useState("")
  const [returnDate, setReturnDate] = useState("")

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    const params = new URLSearchParams()
    if (location.trim()) params.set("q", location.trim())
    if (pickDate)        params.set("pickup", pickDate)
    if (returnDate)      params.set("return", returnDate)
    router.push(`/fleet${params.toString() ? `?${params.toString()}` : ""}`)
  }

  return (
    <form onSubmit={handleSearch} className="w-full max-w-3xl">
      {/* Desktop */}
      <div className="hidden lg:grid grid-cols-[1fr_1fr_1fr_auto] rounded-2xl overflow-hidden border border-[rgba(212,162,52,0.2)] bg-[rgba(14,12,10,0.85)] backdrop-blur-xl">
        <div className="flex items-center gap-3 px-5 py-4 border-r border-[rgba(240,233,220,0.06)] hover:bg-[rgba(240,233,220,0.03)] transition-colors">
          <MapPin className="w-4 h-4 text-[#d4a234] shrink-0" weight="fill" />
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] uppercase tracking-widest font-semibold text-[#5c5448] mb-0.5">Location</span>
            <input
              type="text"
              placeholder="City or airport"
              value={location}
              onChange={e => setLocation(e.target.value)}
              className="bg-transparent text-[#f0e9dc] text-sm font-medium placeholder:text-[#5c5448] outline-none w-full"
            />
          </div>
        </div>
        <div className="flex items-center gap-3 px-5 py-4 border-r border-[rgba(240,233,220,0.06)] hover:bg-[rgba(240,233,220,0.03)] transition-colors">
          <CalendarBlank className="w-4 h-4 text-[#d4a234] shrink-0" weight="fill" />
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] uppercase tracking-widest font-semibold text-[#5c5448] mb-0.5">Pick-up</span>
            <input
              type="date"
              value={pickDate}
              onChange={e => setPickDate(e.target.value)}
              className="bg-transparent text-[#f0e9dc] text-sm font-medium outline-none w-full [color-scheme:dark]"
            />
          </div>
        </div>
        <div className="flex items-center gap-3 px-5 py-4 hover:bg-[rgba(240,233,220,0.03)] transition-colors">
          <CalendarBlank className="w-4 h-4 text-[#9a9082] shrink-0" weight="fill" />
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] uppercase tracking-widest font-semibold text-[#5c5448] mb-0.5">Return</span>
            <input
              type="date"
              value={returnDate}
              onChange={e => setReturnDate(e.target.value)}
              min={pickDate}
              className="bg-transparent text-[#f0e9dc] text-sm font-medium outline-none w-full [color-scheme:dark]"
            />
          </div>
        </div>
        <button
          type="submit"
          className="flex items-center gap-2 bg-[#d4a234] hover:bg-[#b88a28] text-[#0e0c0a] px-7 font-bold text-sm transition-colors active:scale-95 whitespace-nowrap"
        >
          Search <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Mobile */}
      <div className="lg:hidden flex flex-col gap-3 bg-[rgba(14,12,10,0.9)] backdrop-blur-xl border border-[rgba(212,162,52,0.15)] rounded-2xl p-4">
        <div className="flex items-center gap-3 border-b border-[rgba(240,233,220,0.06)] pb-3">
          <MapPin className="w-4 h-4 text-[#d4a234]" weight="fill" />
          <input
            type="text"
            placeholder="City or airport"
            value={location}
            onChange={e => setLocation(e.target.value)}
            className="bg-transparent text-[#f0e9dc] text-sm font-medium placeholder:text-[#5c5448] outline-none flex-1"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2">
            <CalendarBlank className="w-4 h-4 text-[#d4a234]" weight="fill" />
            <input
              type="date"
              value={pickDate}
              onChange={e => setPickDate(e.target.value)}
              className="bg-transparent text-[#f0e9dc] text-xs font-medium outline-none flex-1 [color-scheme:dark]"
            />
          </div>
          <div className="flex items-center gap-2">
            <CalendarBlank className="w-4 h-4 text-[#9a9082]" weight="fill" />
            <input
              type="date"
              value={returnDate}
              onChange={e => setReturnDate(e.target.value)}
              min={pickDate}
              className="bg-transparent text-[#f0e9dc] text-xs font-medium outline-none flex-1 [color-scheme:dark]"
            />
          </div>
        </div>
        <button
          type="submit"
          className="flex items-center justify-center gap-2 bg-[#d4a234] hover:bg-[#b88a28] text-[#0e0c0a] py-3.5 rounded-xl font-bold text-sm transition-colors"
        >
          Search Cars <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  )
}

const stats = [
  { value: "500+",  label: "Vehicles" },
  { value: "40+",   label: "Cities" },
  { value: "50k+",  label: "Clients" },
  { value: "4.9",   label: "Rating" },
]

export function HeroSection() {
  const reduce = useReducedMotion()

  return (
    <section className="relative min-h-[100dvh] grid grid-cols-1 lg:grid-cols-2 overflow-hidden bg-[#0e0c0a]">
      {/* Left — content */}
      <div className="flex flex-col justify-center px-8 lg:px-16 xl:px-24 pt-28 pb-16 lg:pt-0 lg:pb-0 relative z-10">
        {/* Badge */}
        <motion.div
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[rgba(212,162,52,0.3)] bg-[rgba(212,162,52,0.08)] w-fit mb-10"
          initial={reduce ? {} : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#d4a234]" />
          <span className="text-[11px] font-semibold uppercase tracking-widest text-[#d4a234]">Premium Car Rental</span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          className="font-display font-bold text-[#f0e9dc] leading-[0.93] tracking-tight"
          style={{ fontSize: "clamp(48px, 6vw, 88px)" }}
          initial={reduce ? {} : { opacity: 0, x: -32 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
        >
          Drive the
          <br />
          <span className="text-[#d4a234]">Extraordinary</span>
          <br />
          Every Day
        </motion.h1>

        {/* Sub */}
        <motion.p
          className="text-base lg:text-lg text-[#9a9082] mt-6 max-w-[400px] leading-relaxed"
          initial={reduce ? {} : { opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.22 }}
        >
          The world&apos;s finest cars, on demand. Instant booking, transparent pricing, 24/7 concierge.
        </motion.p>

        {/* Booking bar */}
        <motion.div
          className="mt-10"
          initial={reduce ? {} : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.35 }}
        >
          <BookingBar />
        </motion.div>

        {/* Stats */}
        <motion.div
          className="mt-12 grid grid-cols-4 gap-4 border-t border-[rgba(240,233,220,0.06)] pt-8 max-w-sm lg:max-w-none"
          initial={reduce ? {} : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.5 }}
        >
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={reduce ? {} : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.5 + i * 0.06 }}
            >
              <div className="font-price text-xl lg:text-2xl font-bold text-[#f0e9dc]">{stat.value}</div>
              <div className="text-xs text-[#5c5448] mt-0.5">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Right — image */}
      <motion.div
        className="relative hidden lg:block"
        initial={reduce ? {} : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
      >
        <Image
          src="https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=1400&q=90"
          alt="Lamborghini Urus at dusk"
          fill
          className="object-cover object-center"
          priority
          sizes="50vw"
        />
        {/* Left fade */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0e0c0a] via-[#0e0c0a]/30 to-transparent" />
        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#0e0c0a] to-transparent" />
        {/* Gold accent line */}
        <div className="absolute left-0 top-1/4 bottom-1/4 w-px bg-gradient-to-b from-transparent via-[#d4a234]/40 to-transparent" />
      </motion.div>

      {/* Mobile background image */}
      <div className="absolute inset-0 lg:hidden">
        <Image
          src="https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=900&q=80"
          alt="Luxury car"
          fill
          className="object-cover object-center opacity-15"
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e0c0a] via-[#0e0c0a]/80 to-[#0e0c0a]/60" />
      </div>
    </section>
  )
}
