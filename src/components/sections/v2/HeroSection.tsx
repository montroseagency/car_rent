"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { motion, useReducedMotion } from "motion/react"
import { MapPin, CalendarBlank, ArrowDown, ArrowRight } from "@phosphor-icons/react"

function BookingBar() {
  const [pickup, setPickup] = useState("")
  const [returnLoc, setReturnLoc] = useState("")
  const [pickDate, setPickDate] = useState("")
  const [returnDate, setReturnDate] = useState("")

  return (
    <div className="w-full max-w-5xl mx-auto">
      {/* Desktop booking bar */}
      <div className="hidden lg:grid grid-cols-[1fr_1fr_1fr_1fr_auto] bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl overflow-hidden">
        {/* Pickup Location */}
        <div className="flex items-center gap-3 px-6 py-5 border-r border-white/10 hover:bg-white/5 transition-colors">
          <MapPin className="w-5 h-5 text-[#C0392B] shrink-0" weight="fill" />
          <div className="flex flex-col min-w-0">
            <span className="text-white/40 text-[10px] uppercase tracking-widest font-semibold mb-1">Pick-up</span>
            <input
              type="text"
              placeholder="City or airport"
              value={pickup}
              onChange={(e) => setPickup(e.target.value)}
              className="bg-transparent text-white text-sm font-medium placeholder:text-white/30 outline-none w-full"
            />
          </div>
        </div>

        {/* Return Location */}
        <div className="flex items-center gap-3 px-6 py-5 border-r border-white/10 hover:bg-white/5 transition-colors">
          <MapPin className="w-5 h-5 text-white/30 shrink-0" weight="fill" />
          <div className="flex flex-col min-w-0">
            <span className="text-white/40 text-[10px] uppercase tracking-widest font-semibold mb-1">Return</span>
            <input
              type="text"
              placeholder="Same as pick-up"
              value={returnLoc}
              onChange={(e) => setReturnLoc(e.target.value)}
              className="bg-transparent text-white text-sm font-medium placeholder:text-white/30 outline-none w-full"
            />
          </div>
        </div>

        {/* Pick-up Date */}
        <div className="flex items-center gap-3 px-6 py-5 border-r border-white/10 hover:bg-white/5 transition-colors">
          <CalendarBlank className="w-5 h-5 text-[#C0392B] shrink-0" weight="fill" />
          <div className="flex flex-col min-w-0">
            <span className="text-white/40 text-[10px] uppercase tracking-widest font-semibold mb-1">Pick-up Date</span>
            <input
              type="date"
              value={pickDate}
              onChange={(e) => setPickDate(e.target.value)}
              className="bg-transparent text-white text-sm font-medium placeholder:text-white/30 outline-none w-full [color-scheme:dark]"
            />
          </div>
        </div>

        {/* Return Date */}
        <div className="flex items-center gap-3 px-6 py-5 hover:bg-white/5 transition-colors">
          <CalendarBlank className="w-5 h-5 text-white/30 shrink-0" weight="fill" />
          <div className="flex flex-col min-w-0">
            <span className="text-white/40 text-[10px] uppercase tracking-widest font-semibold mb-1">Return Date</span>
            <input
              type="date"
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              className="bg-transparent text-white text-sm font-medium placeholder:text-white/30 outline-none w-full [color-scheme:dark]"
            />
          </div>
        </div>

        {/* CTA */}
        <Link
          href="/fleet"
          className="flex items-center gap-2 bg-[#C0392B] hover:bg-[#a93226] text-white px-8 font-semibold text-sm transition-colors whitespace-nowrap"
        >
          Search Cars
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Mobile booking card */}
      <div className="lg:hidden bg-white rounded-2xl p-5 shadow-2xl flex flex-col gap-4">
        <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
          <MapPin className="w-5 h-5 text-[#C0392B] shrink-0" weight="fill" />
          <div className="flex flex-col flex-1">
            <span className="text-gray-400 text-[10px] uppercase tracking-widest font-semibold mb-0.5">Pick-up Location</span>
            <input
              type="text"
              placeholder="City or airport"
              className="text-gray-900 text-sm font-medium placeholder:text-gray-300 outline-none w-full"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2 border border-gray-100 rounded-xl px-3 py-3">
            <CalendarBlank className="w-4 h-4 text-[#C0392B]" weight="fill" />
            <div className="flex flex-col">
              <span className="text-gray-400 text-[9px] uppercase tracking-widest font-semibold">From</span>
              <input type="date" className="text-gray-900 text-xs font-medium outline-none w-full" />
            </div>
          </div>
          <div className="flex items-center gap-2 border border-gray-100 rounded-xl px-3 py-3">
            <CalendarBlank className="w-4 h-4 text-gray-400" weight="fill" />
            <div className="flex flex-col">
              <span className="text-gray-400 text-[9px] uppercase tracking-widest font-semibold">To</span>
              <input type="date" className="text-gray-900 text-xs font-medium outline-none w-full" />
            </div>
          </div>
        </div>
        <Link
          href="/fleet"
          className="flex items-center justify-center gap-2 bg-[#C0392B] hover:bg-[#a93226] text-white rounded-xl py-4 font-semibold text-sm transition-colors"
        >
          Search Cars
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  )
}

export default function HeroSection() {
  const reduce = useReducedMotion()

  return (
    <section className="relative min-h-[100dvh] flex flex-col overflow-hidden">
      {/* Background image - full bleed */}
      <Image
        src="https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=1920&q=90"
        alt="Ferrari on mountain road"
        fill
        priority
        className="object-cover object-center"
        sizes="100vw"
      />

      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A2E] via-[#1A1A2E]/60 to-[#1A1A2E]/20" />
      {/* Subtle vignette on sides */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#1A1A2E]/40 via-transparent to-[#1A1A2E]/40" />

      {/* Content — sits at the bottom of the viewport */}
      <div className="relative z-10 flex-1 flex flex-col justify-end pb-16 pt-32">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 w-full">

          {/* Eyebrow label */}
          <motion.p
            className="text-[#C0392B] text-xs font-semibold uppercase tracking-[0.3em] text-center mb-6"
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          >
            The Premium Car Rental Experience
          </motion.p>

          {/* Headline */}
          <motion.h1
            className="font-display font-bold text-white text-center
              text-[56px] sm:text-[80px] lg:text-[100px] xl:text-[120px]
              leading-[0.9] tracking-tight mb-6"
            initial={reduce ? false : { opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
          >
            Drive Without<br />
            <span className="text-[#C0392B]">Limits</span>
          </motion.h1>

          {/* Subtext */}
          <motion.p
            className="text-white/60 text-center text-lg lg:text-xl mb-12 max-w-xl mx-auto leading-relaxed"
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.35 }}
          >
            Premium cars, instant booking, 24/7 support.
          </motion.p>

          {/* Booking Bar */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.5 }}
          >
            <BookingBar />
          </motion.div>

        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2"
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.6 }}
      >
        <span className="text-white/30 text-[10px] uppercase tracking-widest">Scroll</span>
        <motion.div
          animate={reduce ? {} : { y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
        >
          <ArrowDown className="w-5 h-5 text-white/30" />
        </motion.div>
      </motion.div>
    </section>
  )
}
