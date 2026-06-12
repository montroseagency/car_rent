"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { Users, GasPump, GearSix, Star } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import type { Car } from "@/types";

interface CarCardProps {
  car: Car;
  variant?: "grid" | "compact";
}

const statusConfig: Record<
  Car["status"],
  { label: string; className: string }
> = {
  available: {
    label: "Available",
    className: "bg-green-500/90 text-white",
  },
  rented: {
    label: "Rented",
    className: "bg-amber-500/90 text-white",
  },
  maintenance: {
    label: "In Service",
    className: "bg-blue-500/90 text-white",
  },
  retired: {
    label: "Retired",
    className: "bg-gray-400/90 text-white",
  },
};

export function CarCard({ car, variant = "grid" }: CarCardProps) {
  const status = statusConfig[car.status];
  const displayFeatures = car.features.slice(0, 3);

  if (variant === "compact") {
    return (
      <motion.div
        whileHover={{ y: -4 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="rounded-xl overflow-hidden bg-white shadow-sm cursor-pointer group border border-[#E2E8F0]"
      >
        <div className="relative h-36 overflow-hidden">
          <Image
            src={car.images[0]}
            alt={car.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, 300px"
          />
          <span
            className={cn(
              "absolute top-2 right-2 text-xs font-semibold px-2 py-0.5 rounded backdrop-blur-sm",
              status.className
            )}
          >
            {status.label}
          </span>
        </div>
        <div className="p-4">
          <p className="font-display text-sm font-bold text-[#1A202C] truncate">
            {car.name}
          </p>
          <p className="text-xs text-[#4A5568] mt-0.5">{car.year}</p>
          <p className="font-mono-price text-sm font-bold text-[#C0392B] mt-2">
            ${car.daily_rate}/day
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="rounded-xl overflow-hidden bg-white shadow-sm cursor-pointer group"
    >
      {/* Image area */}
      <div className="relative h-52 overflow-hidden">
        <Image
          src={car.images[0]}
          alt={car.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        {/* Status badge */}
        <span
          className={cn(
            "absolute top-3 left-3 text-xs font-semibold px-2.5 py-1 rounded backdrop-blur-sm",
            status.className
          )}
        >
          {status.label}
        </span>
        {/* Price badge */}
        <span className="absolute top-3 right-3 bg-[#1A1A2E]/90 backdrop-blur-sm px-3 py-1 rounded text-white font-mono-price text-sm">
          ${car.daily_rate}/day
        </span>
      </div>

      {/* Content */}
      <div className="p-5">
        {/* Row 1: Name + year */}
        <div className="flex items-start justify-between gap-2">
          <p className="font-display text-base font-bold text-[#1A202C] leading-snug">
            {car.name}
          </p>
          <span className="text-xs text-[#4A5568] shrink-0 mt-0.5">
            {car.year}
          </span>
        </div>

        {/* Row 2: Specs */}
        <div className="flex gap-3 mt-2 text-xs text-[#4A5568]">
          <span className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            {car.seats}
          </span>
          <span className="flex items-center gap-1 capitalize">
            <GasPump className="w-3.5 h-3.5" />
            {car.fuel_type}
          </span>
          <span className="flex items-center gap-1 capitalize">
            <GearSix className="w-3.5 h-3.5" />
            {car.transmission}
          </span>
        </div>

        {/* Row 3: Feature chips */}
        {displayFeatures.length > 0 && (
          <div className="mt-3 flex gap-1 flex-wrap">
            {displayFeatures.map((feature) => (
              <span
                key={feature}
                className="text-xs bg-[#F4F6F9] text-[#4A5568] px-2 py-0.5 rounded"
              >
                {feature}
              </span>
            ))}
          </div>
        )}

        {/* Row 4: Rating + CTA */}
        <div className="mt-4 flex items-center justify-between">
          <span className="flex items-center gap-1 text-sm">
            <Star weight="fill" className="w-4 h-4 text-amber-400" />
            <span className="font-semibold text-[#1A202C]">
              {car.rating?.toFixed(1) ?? "N/A"}
            </span>
            {car.reviews_count != null && (
              <span className="text-xs text-[#4A5568]">
                ({car.reviews_count})
              </span>
            )}
          </span>
          <Button size="sm" asChild>
            <Link href={`/fleet/${car.id}`}>Book</Link>
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
