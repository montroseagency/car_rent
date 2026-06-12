"use client"

import Image from "next/image"
import { useRef } from "react"
import { motion, useReducedMotion, useInView, animate } from "motion/react"
import { useEffect, useState } from "react"
import { CheckCircle, Car, Headset, ShieldCheck, Timer, Star } from "@phosphor-icons/react"

// ─── Animated counter ───────────────────────────────────────────────────────

function CountUp({
  to,
  suffix = "",
  duration = 1.8,
  trigger,
}: {
  to: number
  suffix?: string
  duration?: number
  trigger: boolean
}) {
  const [display, setDisplay] = useState(0)
  const reduce = useReducedMotion()

  useEffect(() => {
    if (!trigger) return
    if (reduce) { setDisplay(to); return }
    const controls = animate(0, to, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(Math.floor(v)),
    })
    return () => controls.stop()
  }, [trigger, to, duration, reduce])

  return <>{display}{suffix}</>
}

// ─── Image cell with hover zoom ──────────────────────────────────────────────

function ImageCell({
  src,
  alt,
  children,
  className = "",
  delay = 0,
}: {
  src: string
  alt: string
  children: React.ReactNode
  className?: string
  delay?: number
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={`relative overflow-hidden rounded-2xl group ${className}`}
      initial={reduce ? {} : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay }}
    >
      <motion.div
        className="absolute inset-0"
        whileHover={reduce ? {} : { scale: 1.06 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        <Image
          src={src}
          alt={alt}
          fill
          className="object-cover object-center"
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-[#0e0c0a] via-[#0e0c0a]/50 to-transparent" />
      {/* Hover shimmer overlay */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-t from-[rgba(212,162,52,0.08)] to-transparent pointer-events-none" />
      <div className="relative z-10 h-full flex flex-col justify-end">
        {children}
      </div>
    </motion.div>
  )
}

// ─── Stat cell ───────────────────────────────────────────────────────────────

function StatCell({
  children,
  gold = false,
  delay = 0,
}: {
  children: React.ReactNode
  gold?: boolean
  delay?: number
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={[
        "relative overflow-hidden rounded-2xl p-8 flex flex-col justify-between group",
        gold
          ? "bg-[#d4a234]"
          : "bg-[#151210] border border-[rgba(240,233,220,0.06)] hover:border-[rgba(212,162,52,0.25)] transition-colors duration-300",
      ].join(" ")}
      initial={reduce ? {} : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay }}
    >
      {/* Subtle gold corner glow on non-gold cells */}
      {!gold && (
        <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-[rgba(212,162,52,0.06)] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      )}
      {children}
    </motion.div>
  )
}

// ─── Main section ────────────────────────────────────────────────────────────

export function WhyVeloxSection() {
  const reduce = useReducedMotion()

  // Section inView trigger for count-up
  const sectionRef = useRef<HTMLDivElement>(null)
  const inView = useInView(sectionRef, { once: true, margin: "-80px" })

  // Header animation
  const headerAnim = {
    initial: reduce ? {} : { opacity: 0, x: -32 },
    whileInView: { opacity: 1, x: 0 },
    viewport: { once: true, amount: 0.3 },
    transition: { duration: 0.75, ease: [0.16, 1, 0.3, 1] as const },
  }

  return (
    <section
      ref={sectionRef}
      className="bg-[#0e0c0a] py-24 lg:py-32 border-t border-[rgba(240,233,220,0.04)] overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10">

        {/* Header row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <motion.div {...headerAnim}>
            <h2 className="font-display text-4xl lg:text-5xl xl:text-6xl font-bold text-[#f0e9dc] leading-[0.95] tracking-tight">
              Why Drivers<br />Choose VELOX
            </h2>
          </motion.div>
          <motion.p
            className="text-[#9a9082] text-base max-w-xs leading-relaxed lg:text-right"
            initial={reduce ? {} : { opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          >
            Built for people who care deeply about the drive. Every detail, obsessed over.
          </motion.p>
        </div>

        {/* ─── Bento Grid ─────────────────────────────────────────────────── */}
        {/* Row 1: [image col-span-2] [gold stat] */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

          {/* CELL 1 — Large image: fleet overview */}
          <ImageCell
            src="https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?w=1000&q=90"
            alt="Premium VELOX fleet lined up"
            className="md:col-span-2 min-h-[340px] lg:min-h-[380px]"
            delay={0.05}
          >
            <div className="p-8">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[rgba(212,162,52,0.15)] border border-[rgba(212,162,52,0.25)] text-[10px] font-bold uppercase tracking-widest text-[#d4a234] mb-4">
                <Car className="w-3 h-3" weight="fill" /> Premium Fleet
              </span>
              <div className="font-price text-6xl lg:text-7xl font-bold text-[#f0e9dc] leading-none mb-2">
                <CountUp to={500} suffix="+" duration={1.6} trigger={inView} />
              </div>
              <div className="text-[#9a9082] text-sm">Vehicles worldwide — economy to exotic.</div>
            </div>
          </ImageCell>

          {/* CELL 2 — Gold stat: booking speed */}
          <StatCell gold delay={0.12}>
            <div>
              <CheckCircle className="w-9 h-9 text-[#0e0c0a]" weight="duotone" />
            </div>
            <div>
              <div className="font-price text-5xl font-bold text-[#0e0c0a] mb-1 leading-none">
                &lt;&nbsp;2 min
              </div>
              <div className="text-[#0e0c0a]/50 text-[10px] uppercase tracking-widest mb-3">
                Average booking time
              </div>
              <p className="text-[#0e0c0a]/75 text-sm leading-relaxed">
                Search, select, pay. Your car confirmed before you finish your coffee.
              </p>
            </div>
          </StatCell>

          {/* CELL 3 — Image: transparent pricing */}
          <ImageCell
            src="https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=700&q=85"
            alt="Transparent receipt and pricing"
            className="min-h-[300px]"
            delay={0.18}
          >
            <div className="p-7">
              <ShieldCheck className="w-8 h-8 text-[#d4a234] mb-4" weight="duotone" />
              <h3 className="font-display text-lg font-bold text-[#f0e9dc] mb-2 leading-tight">
                What you see is what you pay.
              </h3>
              <p className="text-[#9a9082] text-sm leading-relaxed">
                Transparent pricing, full deposit protection. Zero surprises at pickup.
              </p>
            </div>
          </ImageCell>

          {/* CELL 4 — Dark stat: 24/7 support with live pulse */}
          <StatCell delay={0.22}>
            <div className="flex items-center justify-between">
              <Headset className="w-9 h-9 text-[#d4a234]" weight="duotone" />
              {/* Live pulse */}
              <div className="flex items-center gap-1.5">
                <motion.span
                  className="w-2 h-2 rounded-full bg-emerald-500"
                  animate={reduce ? {} : { scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                  transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                />
                <span className="text-[10px] text-emerald-500 font-semibold uppercase tracking-wider">Live</span>
              </div>
            </div>
            <div>
              <div className="font-display text-4xl font-bold text-[#f0e9dc] mb-1 leading-tight">
                24 / 7
              </div>
              <div className="text-[#5c5448] text-[10px] uppercase tracking-widest mb-3">
                Concierge support
              </div>
              <p className="text-[#9a9082] text-sm leading-relaxed">
                Live chat, phone, on-site. Around the clock, 365 days a year.
              </p>
            </div>
          </StatCell>

          {/* CELL 5 — Image: open road / delivery */}
          <ImageCell
            src="https://images.unsplash.com/photo-1485291571150-772bcfc10da5?w=800&q=85"
            alt="Car delivery on open road"
            className="min-h-[300px]"
            delay={0.26}
          >
            <div className="p-7">
              <Timer className="w-8 h-8 text-[#d4a234] mb-4" weight="duotone" />
              <h3 className="font-display text-lg font-bold text-[#f0e9dc] mb-2 leading-tight">
                Delivered to your door.
              </h3>
              <p className="text-[#9a9082] text-sm leading-relaxed">
                Skip the counter. We deliver and collect at any address in your city.
              </p>
            </div>
          </ImageCell>
        </div>

        {/* ─── Bottom stat strip ───────────────────────────────────────────── */}
        <motion.div
          className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4"
          initial={reduce ? {} : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
        >
          {[
            {
              image: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=600&q=80",
              stat: <CountUp to={40} suffix="+" duration={1.4} trigger={inView} />,
              label: "Cities worldwide",
              alt: "Mercedes AMG city delivery",
            },
            {
              image: "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=600&q=80",
              stat: <CountUp to={50} suffix="k+" duration={1.5} trigger={inView} />,
              label: "Happy clients",
              alt: "Happy customers",
            },
            {
              image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=600&q=80",
              stat: (
                <>
                  <CountUp to={4} suffix="" duration={1.2} trigger={inView} />
                  .9
                  <Star className="inline w-5 h-5 ml-1 text-[#d4a234]" weight="fill" />
                </>
              ),
              label: "Average rating",
              alt: "Porsche 911 — top rated",
            },
            {
              image: "https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=600&q=80",
              stat: <CountUp to={120} suffix="pt" duration={1.6} trigger={inView} />,
              label: "Inspection checklist",
              alt: "Vehicle inspection",
            },
          ].map(({ image, stat, label, alt }) => (
            <div
              key={label}
              className="relative overflow-hidden rounded-2xl group min-h-[140px]"
            >
              <motion.div
                className="absolute inset-0"
                whileHover={reduce ? {} : { scale: 1.07 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              >
                <Image
                  src={image}
                  alt={alt}
                  fill
                  className="object-cover object-center"
                  sizes="(max-width: 768px) 50vw, 25vw"
                />
              </motion.div>
              <div className="absolute inset-0 bg-gradient-to-t from-[#0e0c0a] via-[#0e0c0a]/60 to-transparent" />
              <div className="relative z-10 h-full flex flex-col justify-end p-5">
                <div className="font-price text-2xl font-bold text-[#f0e9dc] leading-none mb-0.5 flex items-center">
                  {stat}
                </div>
                <div className="text-[#9a9082] text-xs">{label}</div>
              </div>
            </div>
          ))}
        </motion.div>

      </div>
    </section>
  )
}
