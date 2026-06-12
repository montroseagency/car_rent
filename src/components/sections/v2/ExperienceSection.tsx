"use client"

import Image from "next/image"
import { motion, useReducedMotion } from "motion/react"

const PANELS = [
  {
    number: "01",
    title: "Precision Engineering",
    description: "Every vehicle maintained to showroom standard.",
    image: "https://images.unsplash.com/photo-1489824904134-891ab64532f1?w=1920&q=90",
  },
  {
    number: "02",
    title: "Total Freedom",
    description: "No mileage limits on select vehicles.",
    image: "https://images.unsplash.com/photo-1449965408869-eaa3f722e2af?w=1920&q=90",
  },
  {
    number: "03",
    title: "Raw Performance",
    description: "0-60mph in under 3.5 seconds.",
    image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1920&q=90",
  },
]

export default function ExperienceSection() {
  const reduce = useReducedMotion()

  return (
    <section className="bg-[#1A1A2E] py-24 lg:py-32">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10">

        {/* Heading */}
        <motion.div
          className="text-center mb-16"
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="text-[#C0392B] text-xs font-semibold uppercase tracking-[0.3em] mb-4">
            What Sets Us Apart
          </p>
          <h2 className="font-display font-bold text-white text-5xl lg:text-7xl">
            The VELOX Experience
          </h2>
        </motion.div>

        {/* Panels — edge to edge, no gap */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 rounded-2xl overflow-hidden">
          {PANELS.map((panel, i) => (
            <motion.div
              key={panel.number}
              className="relative h-[70dvh] overflow-hidden cursor-pointer group"
              initial={reduce ? false : { opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: i * 0.1 }}
            >
              {/* Background image */}
              <Image
                src={panel.image}
                alt={panel.title}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, 33vw"
              />

              {/* Dark overlay — brightens on hover */}
              <div className="absolute inset-0 bg-[#1A1A2E]/60 group-hover:bg-[#1A1A2E]/40 transition-colors duration-500" />

              {/* Faded giant number */}
              <div className="absolute top-0 right-0 overflow-hidden">
                <span className="font-display font-bold text-[180px] lg:text-[200px] leading-none text-white/[0.06] select-none block -mt-6 -mr-4">
                  {panel.number}
                </span>
              </div>

              {/* Content — slides up on hover */}
              <div className="absolute bottom-0 left-0 right-0 p-8 translate-y-2 group-hover:-translate-y-1 transition-transform duration-500">
                <span className="text-[#C0392B] text-xs font-semibold uppercase tracking-[0.3em] mb-3 block">
                  {panel.number}
                </span>
                <h3 className="font-display font-bold text-white text-2xl lg:text-3xl mb-3 leading-tight">
                  {panel.title}
                </h3>
                <p className="text-white/50 text-sm leading-relaxed max-w-xs">
                  {panel.description}
                </p>
              </div>

              {/* Bottom gradient for readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A2E]/80 via-transparent to-transparent pointer-events-none" />
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  )
}
