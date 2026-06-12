"use client";

import { useRef } from "react";
import { motion, useInView } from "motion/react";

interface StatsSectionProps {
  totalCars?: number;
  totalCustomers?: number;
}

export function StatsSection({ totalCars, totalCustomers }: StatsSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  const stats = [
    { value: "12+", label: "Years of Excellence" },
    { value: totalCars ? `${totalCars}+` : "500+", label: "Vehicles in Fleet" },
    { value: "40+", label: "Cities Covered" },
    { value: totalCustomers ? (totalCustomers >= 1000 ? `${Math.floor(totalCustomers / 1000)}k+` : `${totalCustomers}+`) : "50k+", label: "Satisfied Customers" },
  ];

  return (
    <section className="bg-[#151210] border-y border-[rgba(240,233,220,0.05)] py-16">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
        <div
          ref={ref}
          className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12"
        >
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{
                duration: 0.5,
                ease: "easeOut",
                delay: index * 0.1,
              }}
              className="text-center"
            >
              <p className="font-price font-bold text-5xl lg:text-6xl text-[#d4a234] mb-2">
                {stat.value}
              </p>
              <p className="text-[#5c5448] text-sm font-medium uppercase tracking-wide">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
