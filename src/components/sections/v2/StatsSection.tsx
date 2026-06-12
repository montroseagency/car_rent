"use client"

import { useEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "motion/react"

interface Stat {
  value: number
  suffix: string
  label: string
  display?: string
}

const STATS: Stat[] = [
  { value: 500, suffix: "+", label: "Premium Vehicles" },
  { value: 40, suffix: "+", label: "Cities Worldwide" },
  { value: 50000, suffix: "+", label: "Happy Clients" },
  { value: 4.9, suffix: "", label: "Average Rating", display: "4.9 / 5" },
]

function useCountUp(end: number, duration: number = 1500, shouldStart: boolean = false) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!shouldStart) return
    const startTime = performance.now()
    const isDecimal = end % 1 !== 0

    function tick(now: number) {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = eased * end
      setCount(isDecimal ? Math.round(current * 10) / 10 : Math.floor(current))
      if (progress < 1) requestAnimationFrame(tick)
      else setCount(end)
    }

    requestAnimationFrame(tick)
  }, [end, duration, shouldStart])

  return count
}

function StatItem({ stat, index }: { stat: Stat; index: number }) {
  const reduce = useReducedMotion()
  const [inView, setInView] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const count = useCountUp(stat.value, 1500, !reduce && inView)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true) },
      { threshold: 0.3 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const displayValue = reduce
    ? (stat.display ?? `${stat.value}${stat.suffix}`)
    : stat.display
    ? stat.display.replace(String(stat.value), String(count))
    : `${count}${stat.suffix}`

  return (
    <motion.div
      ref={ref}
      className="flex flex-col items-center text-center px-6 py-12"
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: index * 0.1 }}
    >
      <span className="font-display font-bold text-5xl lg:text-7xl text-[#1A202C] tabular-nums">
        {displayValue}
      </span>
      <span className="text-sm text-[#4A5568] uppercase tracking-widest mt-3 font-medium">
        {stat.label}
      </span>
    </motion.div>
  )
}

export default function StatsSection() {
  return (
    <section className="bg-white py-20">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-[#E2E8F0]">
          {STATS.map((stat, i) => (
            <StatItem key={stat.label} stat={stat} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
