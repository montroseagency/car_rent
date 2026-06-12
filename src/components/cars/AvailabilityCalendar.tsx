"use client";

import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

const DAYS_OF_WEEK = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

interface BookedRange { start: Date; end: Date }

export function AvailabilityCalendar({ carId }: { carId: string }) {
  const today = new Date();
  // Default to June 2026 as requested
  const [year, setYear]   = useState(2026);
  const [month, setMonth] = useState(5);   // June = index 5
  const [bookedRanges, setBookedRanges] = useState<BookedRange[]>([]);

  // Fetch bookings for this car
  useEffect(() => {
    if (!carId) return;
    const controller = new AbortController();
    const access = typeof window !== "undefined" ? localStorage.getItem("velox_access") : null;
    const headers: HeadersInit = {};
    if (access) headers["Authorization"] = `Bearer ${access}`;

    fetch(`${API_BASE}/api/v1/bookings/?car=${carId}&page_size=200`, { headers, signal: controller.signal })
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(data => {
        const ranges: BookedRange[] = (data.results ?? [])
          .filter((b: { status: string }) =>
            ["confirmed", "active", "pending", "rented"].includes(b.status)
          )
          .map((b: { pickup_date: string; return_date: string }) => ({
            start: new Date(b.pickup_date + "T00:00:00"),
            end:   new Date(b.return_date + "T23:59:59"),
          }));
        setBookedRanges(ranges);
      })
      .catch(() => {/* aborted or auth required — show empty calendar */});

    return () => controller.abort();
  }, [carId]);

  const firstDay    = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  };

  const isBooked = (day: number) => {
    const d = new Date(year, month, day);
    return bookedRanges.some(r => d >= r.start && d <= r.end);
  };

  const isToday = (day: number) =>
    day === today.getDate() &&
    month === today.getMonth() &&
    year  === today.getFullYear();

  const isPast = (day: number) => {
    const d = new Date(year, month, day);
    const t = new Date(); t.setHours(0, 0, 0, 0);
    return d < t;
  };

  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={prevMonth}
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#F4F6F9] text-[#4A5568] hover:text-[#1A202C] transition-colors"
        >
          <CaretLeft className="w-4 h-4" />
        </button>
        <span className="text-sm font-semibold text-[#1A202C]">
          {MONTH_NAMES[month]} {year}
        </span>
        <button
          onClick={nextMonth}
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#F4F6F9] text-[#4A5568] hover:text-[#1A202C] transition-colors"
        >
          <CaretRight className="w-4 h-4" />
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 mb-2">
        {DAYS_OF_WEEK.map(d => (
          <div key={d} className="text-center text-xs font-semibold text-[#A0AEC0] py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <motion.div
        key={`${year}-${month}`}
        initial={{ opacity: 0, x: 8 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.2 }}
        className="grid grid-cols-7 gap-0.5"
      >
        {Array.from({ length: firstDay }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day       = i + 1;
          const booked    = isBooked(day);
          const past      = isPast(day);
          const todayFlag = isToday(day);

          return (
            <div
              key={day}
              className={cn(
                "h-8 w-full flex items-center justify-center rounded-md text-xs font-medium transition-colors",
                past      && "text-[#CBD5E0] cursor-default",
                !past && booked  && "bg-red-100 text-red-600 cursor-not-allowed",
                !past && !booked && "bg-green-50 text-green-700 hover:bg-green-100 cursor-default",
                todayFlag && "ring-2 ring-[#C0392B] ring-offset-1"
              )}
              title={booked ? "Booked" : "Available"}
            >
              {day}
            </div>
          );
        })}
      </motion.div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-4 pt-4 border-t border-[#E2E8F0]">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-green-100 border border-green-300" />
          <span className="text-xs text-[#4A5568]">Available</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-red-100 border border-red-300" />
          <span className="text-xs text-[#4A5568]">Booked</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm border-2 border-[#C0392B]" />
          <span className="text-xs text-[#4A5568]">Today</span>
        </div>
      </div>
    </div>
  );
}
