"use client";

import { MapPin, CalendarBlank, MagnifyingGlass } from "@phosphor-icons/react";

export function BookingSearchBar() {
  return (
    <div className="bg-white rounded-xl shadow-2xl border border-[#E2E8F0] p-4">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-0 divide-y md:divide-y-0 md:divide-x divide-[#E2E8F0]">
        {/* Pickup Location */}
        <div className="px-4 py-3">
          <label className="block text-xs font-semibold uppercase tracking-wide text-[#4A5568] mb-1">
            Pickup Location
          </label>
          <div className="flex items-center gap-2">
            <MapPin weight="fill" className="w-4 h-4 text-[#C0392B] shrink-0" />
            <input
              type="text"
              placeholder="City or Airport"
              className="text-sm text-[#1A202C] font-medium border-none outline-none bg-transparent placeholder-[#A0AEC0] w-full"
            />
          </div>
        </div>

        {/* Return Location */}
        <div className="px-4 py-3">
          <label className="block text-xs font-semibold uppercase tracking-wide text-[#4A5568] mb-1">
            Return Location
          </label>
          <div className="flex items-center gap-2">
            <MapPin weight="fill" className="w-4 h-4 text-[#C0392B] shrink-0" />
            <input
              type="text"
              placeholder="Same as pickup"
              className="text-sm text-[#1A202C] font-medium border-none outline-none bg-transparent placeholder-[#A0AEC0] w-full"
            />
          </div>
        </div>

        {/* Pickup Date */}
        <div className="px-4 py-3">
          <label className="block text-xs font-semibold uppercase tracking-wide text-[#4A5568] mb-1">
            Pickup Date
          </label>
          <div className="flex items-center gap-2">
            <CalendarBlank weight="fill" className="w-4 h-4 text-[#C0392B] shrink-0" />
            <input
              type="date"
              className="text-sm text-[#1A202C] font-medium border-none outline-none bg-transparent placeholder-[#A0AEC0] w-full"
            />
          </div>
        </div>

        {/* Return Date */}
        <div className="px-4 py-3">
          <label className="block text-xs font-semibold uppercase tracking-wide text-[#4A5568] mb-1">
            Return Date
          </label>
          <div className="flex items-center gap-2">
            <CalendarBlank weight="fill" className="w-4 h-4 text-[#C0392B] shrink-0" />
            <input
              type="date"
              className="text-sm text-[#1A202C] font-medium border-none outline-none bg-transparent placeholder-[#A0AEC0] w-full"
            />
          </div>
        </div>

        {/* Search button */}
        <div className="px-4 py-3 flex items-end">
          <button className="w-full bg-[#C0392B] hover:bg-[#a93226] text-white font-semibold rounded-lg px-6 py-3 flex items-center justify-center gap-2 transition-colors text-sm">
            Find Your Car
            <MagnifyingGlass weight="bold" className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
