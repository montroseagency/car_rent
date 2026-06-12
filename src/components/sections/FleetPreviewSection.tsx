"use client"

import Image from "next/image"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import { ArrowRight, Users, Lightning, GearSix, Star } from "@phosphor-icons/react"
import { FEATURED_CARS } from "@/lib/mock-data"
import type { Car } from "@/types"

function CarCard({ car, large = false }: { car: Car; large?: boolean }) {
  return (
    <Link
      href={`/cars/${car.id}`}
      className="group relative overflow-hidden rounded-2xl block bg-[#151210]"
      style={{ height: large ? "100%" : undefined }}
    >
      <div className={large ? "absolute inset-0" : "relative h-56 md:h-64"}>
        <Image
          src={car.images[0]}
          alt={car.name}
          fill
          className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
          sizes={large ? "(max-width: 1024px) 100vw, 60vw" : "(max-width: 1024px) 100vw, 40vw"}
        />
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e0c0a] via-[#0e0c0a]/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e0c0a]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>

      {/* Category badge */}
      <div className="absolute top-4 left-4 z-10">
        <span className="inline-block px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest bg-[#d4a234]/90 text-[#0e0c0a]">
          {car.category}
        </span>
      </div>

      {/* Rating */}
      <div className="absolute top-4 right-4 z-10 flex items-center gap-1 bg-[rgba(14,12,10,0.7)] backdrop-blur-sm px-2.5 py-1 rounded-lg">
        <Star className="w-3 h-3 text-[#d4a234]" weight="fill" />
        <span className="text-xs font-semibold text-[#f0e9dc]">{car.rating}</span>
      </div>

      {/* Content */}
      <div className={`absolute bottom-0 left-0 right-0 z-10 p-5 ${large ? "lg:p-8" : ""}`}>
        <div className="flex items-end justify-between gap-3 mb-3">
          <h3 className={`font-display font-bold text-[#f0e9dc] leading-tight ${large ? "text-xl lg:text-2xl" : "text-lg"}`}>
            {car.name}
          </h3>
          <span className="font-price text-[#d4a234] font-bold text-base shrink-0">
            ${car.daily_rate}<span className="text-xs font-normal text-[#9a9082]">/day</span>
          </span>
        </div>
        <div className="flex items-center gap-2 flex-wrap mb-4">
          {[
            { Icon: Users, label: `${car.seats} seats` },
            { Icon: Lightning, label: car.fuel_type },
            { Icon: GearSix, label: car.transmission },
          ].map(({ Icon, label }) => (
            <span
              key={label}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-medium bg-[rgba(240,233,220,0.08)] text-[#9a9082]"
            >
              <Icon className="w-3 h-3" />
              {label}
            </span>
          ))}
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#d4a234] group-hover:gap-2.5 transition-all duration-200">
          Book Now <ArrowRight className="w-3 h-3" />
        </span>
      </div>
    </Link>
  )
}

export function FleetPreviewSection() {
  const reduce = useReducedMotion()
  const [featured, secondary, tertiary, fourth] = FEATURED_CARS

  return (
    <section className="bg-[#0e0c0a] py-24 lg:py-32">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
        {/* Header */}
        <motion.div
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12"
          initial={reduce ? {} : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        >
          <div>
            <h2 className="font-display text-4xl lg:text-5xl font-bold text-[#f0e9dc] leading-tight">
              Our Finest Rides
            </h2>
            <p className="text-[#9a9082] mt-3 max-w-md text-base">
              Handpicked premium vehicles, maintained to factory specification.
            </p>
          </div>
          <Link
            href="/fleet"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#d4a234] hover:text-[#b88a28] transition-colors shrink-0 group"
          >
            View all 500+ cars <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </motion.div>

        {/* Asymmetric bento grid */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 lg:h-[600px]">
          {/* Large left */}
          <motion.div
            className="lg:col-span-3 h-80 lg:h-full"
            initial={reduce ? {} : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
          >
            <CarCard car={featured} large />
          </motion.div>

          {/* Right column — two stacked */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            {[secondary, tertiary].map((car, i) => (
              <motion.div
                key={car.id}
                className="flex-1 h-64 lg:h-auto"
                initial={reduce ? {} : { opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.15 + i * 0.08 }}
              >
                <CarCard car={car} />
              </motion.div>
            ))}
          </div>
        </div>

        {/* Bottom row — 2 more cards side by side */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          {FEATURED_CARS.slice(3, 5).map((car, i) => (
            <motion.div
              key={car.id}
              initial={reduce ? {} : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.1 + i * 0.08 }}
            >
              <CarCard car={car} />
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          className="text-center mt-12"
          initial={reduce ? {} : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <Link
            href="/fleet"
            className="inline-flex items-center gap-2 bg-[#d4a234] hover:bg-[#b88a28] text-[#0e0c0a] font-bold px-8 py-4 rounded-xl text-sm transition-colors active:scale-95 group"
          >
            Browse Full Fleet <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}
