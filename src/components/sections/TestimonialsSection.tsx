"use client"

import Image from "next/image"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import { Star, ArrowRight } from "@phosphor-icons/react"
import { TESTIMONIALS } from "@/lib/mock-data"

export function TestimonialsSection() {
  const reduce = useReducedMotion()

  return (
    <section className="bg-[#0e0c0a] py-24 lg:py-32 border-t border-[rgba(240,233,220,0.04)]">
      {/* Full-width image band */}
      <div className="relative h-[280px] lg:h-[340px] overflow-hidden mb-16">
        <Image
          src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1920&q=85"
          alt="Luxury car on scenic road"
          fill
          className="object-cover object-[center_60%]"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e0c0a] via-[#0e0c0a]/40 to-[#0e0c0a]/60" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center px-6">
            <motion.h2
              className="font-display text-4xl lg:text-5xl font-bold text-[#f0e9dc] leading-tight"
              initial={reduce ? {} : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            >
              What Our Clients Say
            </motion.h2>
            <motion.p
              className="text-[#9a9082] mt-3 text-base"
              initial={reduce ? {} : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
            >
              Over 50,000 completed rentals. 4.9 average rating.
            </motion.p>
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
        {/* Testimonial cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t, index) => (
            <motion.div
              key={t.id}
              className="bg-[#151210] border border-[rgba(240,233,220,0.06)] rounded-2xl p-7 flex flex-col hover:border-[rgba(212,162,52,0.15)] transition-colors duration-300 group"
              initial={reduce ? {} : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: index * 0.08 }}
            >
              {/* Stars */}
              <div className="flex items-center gap-0.5 mb-5">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 text-[#d4a234]" weight="fill" />
                ))}
              </div>

              {/* Quote */}
              <p className="text-[#9a9082] text-sm leading-relaxed mb-6 flex-1 line-clamp-3 italic">
                &ldquo;{t.quote}&rdquo;
              </p>

              {/* Divider */}
              <div className="border-t border-[rgba(240,233,220,0.05)] pt-5">
                <div className="flex items-center gap-3">
                  <Image
                    src={t.avatar}
                    alt={t.name}
                    width={44}
                    height={44}
                    className="w-11 h-11 rounded-full object-cover ring-1 ring-[rgba(212,162,52,0.2)]"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-[#f0e9dc] text-sm font-semibold">{t.name}</div>
                    <div className="text-[#5c5448] text-xs">{t.title}</div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          className="text-center mt-16"
          initial={reduce ? {} : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <Link
            href="/fleet"
            className="inline-flex items-center gap-2 bg-[#d4a234] hover:bg-[#b88a28] text-[#0e0c0a] font-bold px-10 py-4 rounded-xl text-sm transition-colors active:scale-95 group"
          >
            Start Your Experience <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}
