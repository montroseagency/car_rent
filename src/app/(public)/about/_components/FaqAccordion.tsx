"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CaretDown } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

const faqs = [
  {
    question: "What is your cancellation policy?",
    answer:
      "Reservations cancelled more than 48 hours before the pickup time receive a full refund. Cancellations within 48 hours are subject to a one-day rental fee. No-shows forfeit the full deposit. We understand plans change, so we always review exceptional circumstances individually.",
  },
  {
    question: "What is the minimum age to rent a vehicle?",
    answer:
      "The minimum rental age is 21 years for standard vehicles. Drivers aged 21 to 24 may be subject to a young driver surcharge on select premium models. For supercars and ultra-luxury vehicles, the minimum age is 25. A valid driving licence held for at least two years is required in all cases.",
  },
  {
    question: "What insurance coverage is included?",
    answer:
      "All rentals include third-party liability coverage as required by law. Collision Damage Waiver (CDW) and Theft Protection (TP) are available as optional additions and are strongly recommended. Our team can walk you through each option so you drive away fully protected and confident.",
  },
  {
    question: "How much deposit is required?",
    answer:
      "Deposits vary by vehicle class and typically range from $500 for economy vehicles to $5,000 for ultra-luxury models. The deposit is held as a pre-authorisation on your credit card and is released in full within 5 to 7 business days after the vehicle is returned in its original condition.",
  },
  {
    question: "Do you offer vehicle delivery and collection?",
    answer:
      "Yes. We offer white-glove delivery and collection to any address within our service cities, including hotels, airports, private residences, and offices. Delivery within city limits is complimentary for rentals of three days or more. Long-distance delivery is available at a fixed fee depending on distance.",
  },
  {
    question: "Can I extend my rental once it has started?",
    answer:
      "Absolutely. Extensions can be arranged by contacting our support team at any time during your rental period. Subject to the vehicle not being reserved by another customer immediately after your booking, extensions are confirmed within the hour. Daily rates for extensions match your original booking rate.",
  },
  {
    question: "What fuel policy applies to rentals?",
    answer:
      "All vehicles are provided with a full tank and must be returned full. If the vehicle is returned with less fuel than it left with, we charge market rate for the missing fuel plus a small administration fee. For electric vehicles, a full charge at the start is standard, and the same policy applies on return.",
  },
  {
    question: "Are there mileage restrictions?",
    answer:
      "Standard rentals include 200 miles per day. Unlimited mileage packages are available for an additional daily fee and are particularly popular for road trips and extended travel. Excess mileage on standard packages is billed per mile and is clearly stated in your rental agreement before you sign.",
  },
];

function FaqItem({
  question,
  answer,
  isOpen,
  onToggle,
}: {
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="border-b border-[rgba(240,233,220,0.06)] last:border-0">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-4 py-5 text-left group"
        aria-expanded={isOpen}
      >
        <span
          className={cn(
            "font-display font-semibold text-base transition-colors",
            isOpen ? "text-[#d4a234]" : "text-[#f0e9dc] group-hover:text-[#d4a234]"
          )}
        >
          {question}
        </span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.25, ease: "easeInOut" }}
          className="shrink-0"
        >
          <CaretDown
            weight="bold"
            className={cn(
              "w-4 h-4 transition-colors",
              isOpen ? "text-[#d4a234]" : "text-[#5c5448]"
            )}
          />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <p className="pb-5 text-sm text-[#9a9082] leading-relaxed max-w-3xl">
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="bg-[#0e0c0a] py-20 border-t border-[rgba(240,233,220,0.04)]">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
        <div className="max-w-2xl mb-12">
          <h2 className="font-display font-bold text-4xl lg:text-5xl text-[#f0e9dc]">
            Frequently Asked
          </h2>
        </div>

        <div className="max-w-3xl bg-[#151210] rounded-2xl border border-[rgba(240,233,220,0.06)] px-6 lg:px-10">
          {faqs.map((faq, index) => (
            <FaqItem
              key={index}
              question={faq.question}
              answer={faq.answer}
              isOpen={openIndex === index}
              onToggle={() =>
                setOpenIndex(openIndex === index ? null : index)
              }
            />
          ))}
        </div>
      </div>
    </section>
  );
}
