"use client"

import Image from "next/image"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import { ArrowRight } from "@phosphor-icons/react"

const CATEGORIES = [
  {
    slug: "economy",
    label: "Economy",
    from: 89,
    image: "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&q=80",
  },
  {
    slug: "premium",
    label: "Premium",
    from: 180,
    image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&q=80",
  },
  {
    slug: "suv",
    label: "SUV",
    from: 160,
    image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800&q=80",
  },
  {
    slug: "luxury",
    label: "Luxury",
    from: 280,
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&q=80",
  },
  {
    slug: "electric",
    label: "Electric",
    from: 120,
    image: "https://images.unsplash.com/photo-1620891549027-942fdc95d3f5?w=800&q=80",
  },
]

export default function CategorySection() {
  const reduce = useReducedMotion()

  return (
    <section className="bg-white py-24 lg:py-32">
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
            Fleet Categories
          </p>
          <h2 className="font-display text-4xl lg:text-6xl font-bold text-[#1A202C]">
            Find Your Perfect Drive
          </h2>
        </motion.div>

        {/* Cards grid */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {CATEGORIES.map((cat, i) => (
            <motion.div
              key={cat.slug}
              className="relative overflow-hidden rounded-2xl cursor-pointer group"
              initial={reduce ? false : { opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: i * 0.08 }}
              whileHover={reduce ? {} : { scale: 1.03 }}
            >
              {/* Image */}
              <div className="relative h-64 lg:h-80 overflow-hidden">
                <Image
                  src={cat.image}
                  alt={cat.label}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-700"
                  sizes="(max-width: 1024px) 50vw, 20vw"
                />
              </div>

              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A2E] via-[#1A1A2E]/30 to-transparent" />

              {/* Content */}
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <p className="text-white/50 text-xs uppercase tracking-widest mb-1 font-medium">
                  From ${cat.from}/day
                </p>
                <h3 className="font-display font-bold text-white text-xl mb-3">
                  {cat.label}
                </h3>
                <Link
                  href={`/fleet?category=${cat.slug}`}
                  className="inline-flex items-center gap-1 text-[#C0392B] text-sm font-semibold hover:gap-2 transition-all duration-200"
                >
                  Explore <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  )
}
