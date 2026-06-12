"use client"

import Image from "next/image"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import { ArrowRight, Gauge, Users, Lightning } from "@phosphor-icons/react"
import { FEATURED_CARS } from "@/lib/mock-data"
import { Car } from "@/types"

const SPOTLIGHT_IMAGE_OVERRIDES: Record<string, string> = {
  "1": "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=1920&q=90",
  "7": "https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=1920&q=90",
}

function SpotlightCard({ car, reverse }: { car: Car; reverse: boolean }) {
  const reduce = useReducedMotion()
  const bgImage = SPOTLIGHT_IMAGE_OVERRIDES[car.id] ?? car.images[0]

  const fuelLabel =
    car.fuel_type === "electric"
      ? "Electric"
      : car.fuel_type === "hybrid"
      ? "Hybrid"
      : car.fuel_type === "diesel"
      ? "Diesel"
      : "Petrol"

  return (
    <section className="relative min-h-[100dvh] flex items-center overflow-hidden">
      {/* Background image */}
      <Image
        src={bgImage}
        alt={car.name}
        fill
        className="object-cover object-center"
        sizes="100vw"
      />

      {/* Directional gradient overlay */}
      <div
        className={`absolute inset-0 ${
          reverse
            ? "bg-gradient-to-l from-[#1A1A2E] via-[#1A1A2E]/80 to-transparent"
            : "bg-gradient-to-r from-[#1A1A2E] via-[#1A1A2E]/80 to-transparent"
        }`}
      />

      {/* Content */}
      <div
        className={`relative z-10 max-w-[1440px] mx-auto px-6 lg:px-10 w-full flex ${
          reverse ? "justify-end" : "justify-start"
        }`}
      >
        <motion.div
          className="max-w-lg"
          initial={reduce ? false : { opacity: 0, x: reverse ? 60 : -60 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Category badge */}
          <motion.span
            className="inline-block bg-[#C0392B] text-white text-xs px-3 py-1 rounded-full uppercase tracking-widest font-semibold mb-6"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            {car.category}
          </motion.span>

          {/* Car name */}
          <motion.h2
            className="font-display text-white font-bold text-5xl lg:text-7xl xl:text-8xl leading-tight mb-6"
            initial={reduce ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
          >
            {car.brand}<br />
            <span className="text-white/60 text-4xl lg:text-5xl xl:text-6xl font-normal">{car.model}</span>
          </motion.h2>

          {/* Specs row */}
          <motion.div
            className="flex items-center gap-6 mb-8"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <div className="flex items-center gap-2 text-white/50 text-sm">
              <Gauge className="w-4 h-4" weight="duotone" />
              <span>{car.year}</span>
            </div>
            <div className="w-px h-4 bg-white/20" />
            <div className="flex items-center gap-2 text-white/50 text-sm">
              <Users className="w-4 h-4" weight="duotone" />
              <span>{car.seats} seats</span>
            </div>
            <div className="w-px h-4 bg-white/20" />
            <div className="flex items-center gap-2 text-white/50 text-sm">
              <Lightning className="w-4 h-4" weight="duotone" />
              <span>{fuelLabel}</span>
            </div>
          </motion.div>

          {/* Price */}
          <motion.div
            className="mb-10"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.38 }}
          >
            <span className="font-mono-price text-[#C0392B] text-5xl font-bold">
              ${car.daily_rate}
            </span>
            <span className="text-white/40 text-base ml-2">/day</span>
          </motion.div>

          {/* CTA */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.45 }}
          >
            <Link
              href={`/fleet/${car.id}`}
              className="inline-flex items-center gap-3 bg-[#C0392B] hover:bg-[#a93226] text-white px-8 py-4 rounded-xl font-semibold text-base transition-all duration-200 hover:shadow-lg hover:shadow-[#C0392B]/30 hover:-translate-y-0.5"
            >
              Book This Car
              <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

export default function CarSpotlightSection() {
  const spotlightCars = FEATURED_CARS.filter((c) => ["1", "7"].includes(c.id))

  return (
    <div>
      {spotlightCars.map((car, i) => (
        <SpotlightCard key={car.id} car={car} reverse={i % 2 === 1} />
      ))}
    </div>
  )
}
