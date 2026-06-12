"use client"

import Image from "next/image"
import { motion, useReducedMotion } from "motion/react"
import { MagnifyingGlass, CalendarCheck, CarProfile } from "@phosphor-icons/react"

const steps = [
  {
    number: "01",
    Icon: MagnifyingGlass,
    title: "Search & Compare",
    description:
      "Browse 500+ premium vehicles by category, city, or dates. Every car is verified and priced transparently.",
    image: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=700&q=85",
  },
  {
    number: "02",
    Icon: CalendarCheck,
    title: "Reserve Instantly",
    description:
      "Pick your dates, choose optional extras, and pay securely. Instant confirmation — no waiting.",
    image: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=700&q=85",
  },
  {
    number: "03",
    Icon: CarProfile,
    title: "Pick Up and Drive",
    description:
      "Collect your keys at the location, or request delivery. Inspected, fueled, and ready to go.",
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=700&q=85",
  },
]

export function HowItWorksSection() {
  const reduce = useReducedMotion()

  return (
    <section className="bg-[#0e0c0a] py-24 lg:py-32 border-t border-[rgba(240,233,220,0.04)]">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
        {/* Header */}
        <motion.div
          className="mb-16"
          initial={reduce ? {} : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        >
          <h2 className="font-display text-4xl lg:text-5xl font-bold text-[#f0e9dc] leading-tight">
            Book in Three Steps
          </h2>
          <p className="text-[#9a9082] mt-4 max-w-md text-base">
            From search to steering wheel in minutes.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="flex flex-col gap-6">
          {steps.map((step, index) => (
            <motion.div
              key={step.number}
              className="grid grid-cols-1 lg:grid-cols-[auto_1fr_320px] gap-6 lg:gap-10 items-center bg-[#151210] border border-[rgba(240,233,220,0.06)] rounded-2xl p-7 lg:p-10 group hover:border-[rgba(212,162,52,0.2)] transition-colors duration-300"
              initial={reduce ? {} : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: index * 0.1 }}
            >
              {/* Number + Icon */}
              <div className="flex lg:flex-col items-center lg:items-center gap-4 lg:gap-3">
                <div className="w-14 h-14 rounded-xl bg-[rgba(212,162,52,0.1)] border border-[rgba(212,162,52,0.2)] flex items-center justify-center flex-shrink-0 group-hover:bg-[rgba(212,162,52,0.15)] transition-colors">
                  <step.Icon className="w-6 h-6 text-[#d4a234]" weight="duotone" />
                </div>
                <span className="font-price text-4xl font-bold text-[rgba(240,233,220,0.06)] leading-none">
                  {step.number}
                </span>
              </div>

              {/* Text */}
              <div>
                <h3 className="font-display text-xl lg:text-2xl font-bold text-[#f0e9dc] mb-3">
                  {step.title}
                </h3>
                <p className="text-[#9a9082] text-sm leading-relaxed max-w-[420px]">
                  {step.description}
                </p>
              </div>

              {/* Image */}
              <div className="relative h-48 lg:h-40 rounded-xl overflow-hidden hidden sm:block">
                <Image
                  src={step.image}
                  alt={step.title}
                  fill
                  className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  sizes="320px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#151210]/60 to-transparent" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
