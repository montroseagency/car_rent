"use client"

import Image from "next/image"
import { useState } from "react"
import { motion, AnimatePresence, useReducedMotion } from "motion/react"
import { CaretDown } from "@phosphor-icons/react"

const faqs = [
  {
    q: "What documents do I need to rent?",
    a: "A valid driver's license, a government-issued photo ID, and a credit card for the deposit. International licenses are accepted with a valid passport.",
  },
  {
    q: "Is insurance included?",
    a: "Basic collision and theft protection are included in all plans. Comprehensive zero-deductible coverage is available as an upgrade or included in Weekend and Weekly packages.",
  },
  {
    q: "Can I extend my rental?",
    a: "Yes. Contact us at least 4 hours before your scheduled return and we'll extend your booking subject to availability.",
  },
  {
    q: "What is the deposit amount?",
    a: "Deposits range from $500 to $5,000 depending on the vehicle category. The full amount is held on your card and released within 3 business days of return.",
  },
  {
    q: "Is there a minimum age requirement?",
    a: "Drivers must be at least 25 years old. Drivers aged 21-24 can rent with an additional young driver fee of $30/day.",
  },
  {
    q: "What happens if I return the car late?",
    a: "Late returns are billed at the daily rate pro-rated by the hour. Notify us in advance whenever possible so we can adjust your booking and avoid surprise charges.",
  },
  {
    q: "Can I cancel my booking?",
    a: "Cancellations made more than 24 hours before pickup receive a full refund. Cancellations within 24 hours forfeit 50% of the booking amount. No-shows forfeit the full payment.",
  },
]

function FaqItem({
  question,
  answer,
  isOpen,
  onToggle,
  index,
}: {
  question: string
  answer: string
  isOpen: boolean
  onToggle: () => void
  index: number
}) {
  const reduce = useReducedMotion()

  return (
    <motion.div
      className="border-b border-[rgba(240,233,220,0.06)] last:border-0"
      initial={reduce ? {} : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1], delay: index * 0.05 }}
    >
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-4 py-5 text-left group"
        aria-expanded={isOpen}
      >
        <span
          className={[
            "font-display font-semibold text-base transition-colors duration-200",
            isOpen ? "text-[#d4a234]" : "text-[#f0e9dc] group-hover:text-[#d4a234]",
          ].join(" ")}
        >
          {question}
        </span>

        <motion.span
          animate={reduce ? {} : { rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="shrink-0"
        >
          <CaretDown
            weight="bold"
            className={[
              "w-4 h-4 transition-colors duration-200",
              isOpen ? "text-[#d4a234]" : "text-[#5c5448] group-hover:text-[#9a9082]",
            ].join(" ")}
          />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="content"
            initial={reduce ? {} : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduce ? {} : { height: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <p className="pb-5 pr-8 text-sm text-[#9a9082] leading-relaxed">
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export function PricingFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const reduce = useReducedMotion()

  return (
    <section className="relative overflow-hidden border-t border-[rgba(240,233,220,0.04)]">
      {/* Image header */}
      <div className="relative h-56 lg:h-72">
        <Image
          src="https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=1600&q=85"
          alt="Luxury car interior — pricing questions"
          fill
          className="object-cover object-center"
          sizes="100vw"
        />
        {/* Gradient overlay fading to bg at bottom */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0e0c0a]/30 via-[#0e0c0a]/50 to-[#0e0c0a]" />

        <motion.div
          className="absolute inset-0 flex flex-col justify-end px-6 lg:px-10 pb-10"
          initial={reduce ? {} : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="max-w-[1440px] mx-auto w-full">
            <h2 className="font-display font-bold text-4xl lg:text-5xl text-[#f0e9dc]">
              Pricing questions
            </h2>
          </div>
        </motion.div>
      </div>

      {/* Accordion */}
      <div className="bg-[#0e0c0a] py-14 pb-28">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
          <div className="max-w-3xl bg-[#151210] rounded-2xl border border-[rgba(240,233,220,0.06)] px-6 lg:px-10">
            {faqs.map((faq, index) => (
              <FaqItem
                key={index}
                index={index}
                question={faq.q}
                answer={faq.a}
                isOpen={openIndex === index}
                onToggle={() => setOpenIndex(openIndex === index ? null : index)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
