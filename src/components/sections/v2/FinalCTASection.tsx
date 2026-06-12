"use client"

import Image from "next/image"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import { ArrowRight } from "@phosphor-icons/react"

export default function FinalCTASection() {
  const reduce = useReducedMotion()

  return (
    <section className="relative min-h-[100dvh] flex items-center justify-center overflow-hidden">
      {/* Background image */}
      <Image
        src="https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=1920&q=90"
        alt="Lamborghini"
        fill
        className="object-cover object-center"
        sizes="100vw"
      />

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-[#1A1A2E]/70" />

      {/* Content */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-10 w-full flex flex-col items-center">

        {/* Eyebrow */}
        <motion.p
          className="text-[#C0392B] text-xs font-semibold uppercase tracking-[0.3em] mb-6"
          initial={reduce ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          Start Your Journey
        </motion.p>

        {/* Headline */}
        <motion.h2
          className="font-display font-bold text-white text-6xl lg:text-8xl text-center leading-tight tracking-tight mb-6"
          initial={reduce ? false : { opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
        >
          Ready to Drive?
        </motion.h2>

        {/* Subline */}
        <motion.p
          className="text-white/60 text-xl text-center mt-4 mb-12 max-w-md"
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
        >
          Your next adventure starts now.
        </motion.p>

        {/* Buttons */}
        <motion.div
          className="flex flex-col sm:flex-row items-center gap-4"
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
        >
          <Link
            href="/fleet"
            className="inline-flex items-center gap-2 bg-[#C0392B] hover:bg-[#a93226] text-white px-10 py-4 rounded-xl font-semibold text-base transition-all duration-200 hover:shadow-xl hover:shadow-[#C0392B]/30 hover:-translate-y-0.5"
          >
            Browse the Fleet
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 border border-white/30 hover:border-white/70 text-white px-10 py-4 rounded-xl font-semibold text-base transition-all duration-200 hover:-translate-y-0.5 backdrop-blur-sm"
          >
            Contact Us
          </Link>
        </motion.div>

      </div>
    </section>
  )
}
