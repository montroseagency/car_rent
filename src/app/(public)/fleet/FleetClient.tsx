"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  SquaresFour,
  List,
  CaretDown,
  SlidersHorizontal,
  Star,
  Users,
  GasPump,
  Gear,
  MapPin,
  CalendarBlank,
  X,
  ArrowRight,
  Funnel,
  MagnifyingGlass,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/Button";
import { cn, formatPrice } from "@/lib/utils";
import type { Car, CarCategory, FuelType } from "@/types";

// ─── Fuzzy matching ───────────────────────────────────────────────────────────

function levenshtein(a: string, b: string): number {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  const row: number[] = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = i;
    for (let j = 1; j <= b.length; j++) {
      const val = a[i - 1] === b[j - 1] ? row[j - 1] : Math.min(row[j - 1] + 1, prev + 1, row[j] + 1);
      row[j - 1] = prev;
      prev = val;
    }
    row[b.length] = prev;
  }
  return row[b.length];
}

function matchesFuzzy(car: Car, query: string): boolean {
  if (!query.trim()) return true;
  const q = query.toLowerCase().trim();
  const targets = [car.name, car.brand, car.model, car.category, car.fuel_type]
    .map(s => (s ?? "").toLowerCase());

  // Direct substring match first (fast path)
  if (targets.some(t => t.includes(q))) return true;

  // Per-word fuzzy match with Levenshtein tolerance
  const words = q.split(/\s+/).filter(w => w.length >= 2);
  for (const word of words) {
    const tolerance = word.length <= 3 ? 1 : Math.floor(word.length * 0.35);
    for (const target of targets) {
      if (levenshtein(target, word) <= tolerance) return true;
      // Also compare against each word in the target
      for (const tw of target.split(/[\s-_]+/)) {
        if (levenshtein(tw, word) <= tolerance) return true;
      }
    }
  }
  return false;
}

// ─── Types ────────────────────────────────────────────────────────────────────

interface Filters {
  category: CarCategory | "all";
  brands: string[];
  seats: string;
  fuel: FuelType | "all";
  priceMin: string;
  priceMax: string;
  features: string[];
}

const defaultFilters: Filters = {
  category: "all",
  brands: [],
  seats: "all",
  fuel: "all",
  priceMin: "",
  priceMax: "",
  features: [],
};

// ─── Star Rating ──────────────────────────────────────────────────────────────

function StarRating({ rating, count }: { rating: number; count?: number }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            weight={i < Math.floor(rating) ? "fill" : "regular"}
            className={cn(
              "w-3.5 h-3.5",
              i < Math.floor(rating) ? "text-[#d4a234]" : "text-[#3c342c]"
            )}
          />
        ))}
      </div>
      <span className="text-xs text-[#9a9082]">
        {rating.toFixed(1)}
        {count ? ` (${count})` : ""}
      </span>
    </div>
  );
}

// ─── Car Grid Card ────────────────────────────────────────────────────────────

function CarGridCard({ car }: { car: Car }) {
  const fuelLabel: Record<string, string> = {
    petrol: "Petrol",
    diesel: "Diesel",
    electric: "Electric",
    hybrid: "Hybrid",
  };

  const statusLabel: Record<string, string> = {
    available: "Available",
    rented: "Rented",
    maintenance: "Maintenance",
    retired: "Retired",
  };

  const statusDotColor: Record<string, string> = {
    available: "bg-green-500",
    rented: "bg-amber-500",
    maintenance: "bg-blue-500",
    retired: "bg-gray-400",
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="relative overflow-hidden rounded-2xl bg-[#151210] border border-[rgba(240,233,220,0.06)] hover:border-[rgba(212,162,52,0.2)] transition-all duration-300 group flex flex-col"
    >
      {/* Image */}
      <div className="relative h-52 w-full overflow-hidden shrink-0">
        <Image
          src={car.images[0]}
          alt={car.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Status badge top-left */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-[rgba(14,12,10,0.85)] backdrop-blur-sm px-2.5 py-1 rounded-full">
          <span className={cn("w-2 h-2 rounded-full shrink-0", statusDotColor[car.status])} />
          <span className="text-xs font-semibold text-[#f0e9dc]">{statusLabel[car.status]}</span>
        </div>

        {/* Price badge top-right */}
        <div className="absolute top-3 right-3 bg-[rgba(14,12,10,0.85)] backdrop-blur-sm px-3 py-1.5 rounded-lg border border-[rgba(212,162,52,0.2)]">
          <span className="font-price text-sm font-medium text-[#d4a234]">{formatPrice(car.daily_rate)}</span>
          <span className="text-xs text-[#5c5448] ml-1">/day</span>
        </div>

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1">
        {/* Name + Year */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-lg font-bold text-[#f0e9dc] leading-tight">{car.name}</h3>
          <span className="text-xs text-[#5c5448] bg-[#1d1914] px-2 py-0.5 rounded shrink-0 mt-0.5">{car.year}</span>
        </div>

        {/* Spec chips */}
        <div className="mt-3 flex gap-3 flex-wrap">
          <div className="flex items-center gap-1 text-xs text-[#9a9082]">
            <Users weight="fill" className="w-3.5 h-3.5 text-[#d4a234]" />
            <span>{car.seats} seats</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-[#9a9082]">
            <GasPump weight="fill" className="w-3.5 h-3.5 text-[#d4a234]" />
            <span>{fuelLabel[car.fuel_type]}</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-[#9a9082]">
            <Gear weight="fill" className="w-3.5 h-3.5 text-[#d4a234]" />
            <span>{car.transmission === "auto" ? "Automatic" : "Manual"}</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-[#9a9082]">
            <MapPin weight="fill" className="w-3.5 h-3.5 text-[#d4a234]" />
            <span>{(car.mileage / 1000).toFixed(1)}k mi</span>
          </div>
        </div>

        {/* Feature tags */}
        <div className="mt-3 flex gap-1.5 flex-wrap">
          {car.features.slice(0, 3).map((f) => (
            <span
              key={f}
              className="text-xs bg-[#1d1914] text-[#9a9082] px-2 py-0.5 rounded-md"
            >
              {f}
            </span>
          ))}
          {car.features.length > 3 && (
            <span className="text-xs text-[#d4a234] px-1 py-0.5">
              +{car.features.length - 3} more
            </span>
          )}
        </div>

        {/* Bottom row */}
        <div className="mt-4 flex items-center justify-between pt-4 border-t border-[rgba(240,233,220,0.06)]">
          {car.rating ? (
            <StarRating rating={car.rating} count={car.reviews_count} />
          ) : (
            <div />
          )}
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href={`/cars/${car.id}`}>Details</Link>
            </Button>
            {car.status === "available" ? (
              <Button variant="primary" size="sm" asChild>
                <Link href={`/cars/${car.id}#booking`}>Book Now</Link>
              </Button>
            ) : (
              <Button variant="primary" size="sm" disabled>
                Unavailable
              </Button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Car List Card ────────────────────────────────────────────────────────────

function CarListCard({ car }: { car: Car }) {
  const fuelLabel: Record<string, string> = {
    petrol: "Petrol",
    diesel: "Diesel",
    electric: "Electric",
    hybrid: "Hybrid",
  };

  return (
    <motion.div
      whileHover={{ x: 2 }}
      transition={{ duration: 0.15 }}
      className="bg-[#151210] border border-[rgba(240,233,220,0.06)] hover:border-[rgba(212,162,52,0.2)] rounded-2xl transition-all duration-300 overflow-hidden flex group"
    >
      <div className="relative w-52 shrink-0 overflow-hidden">
        <Image
          src={car.images[0]}
          alt={car.name}
          fill
          sizes="208px"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/10" />
      </div>

      <div className="flex-1 p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-bold text-[#f0e9dc]">{car.name}</h3>
              <p className="text-xs text-[#5c5448] mt-0.5">{car.year} · {car.brand}</p>
            </div>
            <div className="text-right shrink-0">
              <div className="font-price text-xl font-bold text-[#d4a234]">{formatPrice(car.daily_rate)}</div>
              <div className="text-xs text-[#5c5448]">per day</div>
            </div>
          </div>

          <div className="mt-3 flex gap-4 flex-wrap">
            <div className="flex items-center gap-1 text-xs text-[#9a9082]">
              <Users weight="fill" className="w-3.5 h-3.5 text-[#d4a234]" />
              {car.seats} seats
            </div>
            <div className="flex items-center gap-1 text-xs text-[#9a9082]">
              <GasPump weight="fill" className="w-3.5 h-3.5 text-[#d4a234]" />
              {fuelLabel[car.fuel_type]}
            </div>
            <div className="flex items-center gap-1 text-xs text-[#9a9082]">
              <Gear weight="fill" className="w-3.5 h-3.5 text-[#d4a234]" />
              {car.transmission === "auto" ? "Automatic" : "Manual"}
            </div>
          </div>

          <div className="mt-2 flex gap-1.5 flex-wrap">
            {car.features.slice(0, 4).map((f) => (
              <span key={f} className="text-xs bg-[#1d1914] text-[#9a9082] px-2 py-0.5 rounded-md">
                {f}
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-[rgba(240,233,220,0.06)]">
          {car.rating && <StarRating rating={car.rating} count={car.reviews_count} />}
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href={`/cars/${car.id}`}>View Details</Link>
            </Button>
            {car.status === "available" ? (
              <Button variant="primary" size="sm" asChild>
                <Link href={`/cars/${car.id}#booking`}>Book Now <ArrowRight className="w-3.5 h-3.5" /></Link>
              </Button>
            ) : (
              <Button variant="primary" size="sm" disabled>Unavailable</Button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Filter Section ───────────────────────────────────────────────────────────

function FilterSection({
  title,
  children,
  defaultOpen = true,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="py-4 border-b border-[rgba(240,233,220,0.06)] last:border-0">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between text-sm font-semibold text-[#f0e9dc] hover:text-[#d4a234] transition-colors"
      >
        {title}
        <CaretDown
          className={cn(
            "w-4 h-4 text-[#5c5448] transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-3 space-y-2">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Pill Radio ───────────────────────────────────────────────────────────────

function PillRadio({
  options,
  value,
  onChange,
}: {
  options: { label: string; value: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={cn(
            "px-3 py-1 rounded-full text-xs font-medium border transition-all duration-150",
            value === opt.value
              ? "bg-[#d4a234] text-[#0e0c0a] border-[#d4a234]"
              : "bg-[#1d1914] text-[#9a9082] border-[rgba(240,233,220,0.06)] hover:border-[#d4a234] hover:text-[#d4a234]"
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

// ─── Filter Sidebar ───────────────────────────────────────────────────────────

function FilterSidebar({
  filters,
  onChange,
  onReset,
  activeCount,
  allBrands,
  allFeatures,
}: {
  filters: Filters;
  onChange: (f: Partial<Filters>) => void;
  onReset: () => void;
  activeCount: number;
  allBrands: string[];
  allFeatures: string[];
}) {

  const toggleBrand = (brand: string) => {
    const next = filters.brands.includes(brand)
      ? filters.brands.filter((b) => b !== brand)
      : [...filters.brands, brand];
    onChange({ brands: next });
  };

  const toggleFeature = (feat: string) => {
    const next = filters.features.includes(feat)
      ? filters.features.filter((f) => f !== feat)
      : [...filters.features, feat];
    onChange({ features: next });
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Funnel weight="fill" className="w-4 h-4 text-[#d4a234]" />
          <h2 className="text-sm font-bold text-[#f0e9dc] uppercase tracking-wider">Filters</h2>
          {activeCount > 0 && (
            <span className="bg-[#d4a234] text-[#0e0c0a] text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
              {activeCount}
            </span>
          )}
        </div>
        {activeCount > 0 && (
          <button
            onClick={onReset}
            className="text-xs text-[#d4a234] hover:text-[#b88a28] font-medium flex items-center gap-1 transition-colors"
          >
            <X className="w-3 h-3" /> Reset
          </button>
        )}
      </div>

      {/* Category */}
      <FilterSection title="Category">
        <PillRadio
          options={[
            { label: "All", value: "all" },
            { label: "Economy", value: "economy" },
            { label: "Premium", value: "premium" },
            { label: "SUV", value: "suv" },
            { label: "Luxury", value: "luxury" },
            { label: "Van", value: "van" },
          ]}
          value={filters.category}
          onChange={(v) => onChange({ category: v as Filters["category"] })}
        />
      </FilterSection>

      {/* Brand */}
      <FilterSection title="Brand">
        <div className="space-y-2">
          {allBrands.map((brand) => (
            <label key={brand} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="checkbox"
                checked={filters.brands.includes(brand)}
                onChange={() => toggleBrand(brand)}
                className="w-4 h-4 rounded border-[#3c342c] accent-[#d4a234] cursor-pointer"
              />
              <span className="text-sm text-[#9a9082] group-hover:text-[#f0e9dc] transition-colors">{brand}</span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Seats */}
      <FilterSection title="Seats">
        <PillRadio
          options={[
            { label: "Any", value: "all" },
            { label: "2", value: "2" },
            { label: "4", value: "4" },
            { label: "5", value: "5" },
            { label: "7+", value: "7" },
          ]}
          value={filters.seats}
          onChange={(v) => onChange({ seats: v })}
        />
      </FilterSection>

      {/* Fuel */}
      <FilterSection title="Fuel Type">
        <PillRadio
          options={[
            { label: "All", value: "all" },
            { label: "Petrol", value: "petrol" },
            { label: "Diesel", value: "diesel" },
            { label: "Electric", value: "electric" },
            { label: "Hybrid", value: "hybrid" },
          ]}
          value={filters.fuel}
          onChange={(v) => onChange({ fuel: v as Filters["fuel"] })}
        />
      </FilterSection>

      {/* Price Range */}
      <FilterSection title="Price Range (per day)">
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <label className="text-xs text-[#5c5448] mb-1 block">Min</label>
            <div className="relative">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-[#5c5448]">$</span>
              <input
                type="number"
                placeholder="0"
                value={filters.priceMin}
                onChange={(e) => onChange({ priceMin: e.target.value })}
                className="w-full pl-5 pr-2 py-2 text-sm border border-[rgba(240,233,220,0.08)] bg-[#1d1914] text-[#f0e9dc] rounded-lg focus:outline-none focus:border-[#d4a234] transition-colors"
              />
            </div>
          </div>
          <div className="w-4 h-px bg-[#3c342c] mt-5 shrink-0" />
          <div className="flex-1">
            <label className="text-xs text-[#5c5448] mb-1 block">Max</label>
            <div className="relative">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-[#5c5448]">$</span>
              <input
                type="number"
                placeholder="1000"
                value={filters.priceMax}
                onChange={(e) => onChange({ priceMax: e.target.value })}
                className="w-full pl-5 pr-2 py-2 text-sm border border-[rgba(240,233,220,0.08)] bg-[#1d1914] text-[#f0e9dc] rounded-lg focus:outline-none focus:border-[#d4a234] transition-colors"
              />
            </div>
          </div>
        </div>
      </FilterSection>

      {/* Features */}
      <FilterSection title="Features" defaultOpen={false}>
        <div className="space-y-2">
          {allFeatures.map((feat) => (
            <label key={feat} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="checkbox"
                checked={filters.features.includes(feat)}
                onChange={() => toggleFeature(feat)}
                className="w-4 h-4 rounded border-[#3c342c] accent-[#d4a234] cursor-pointer"
              />
              <span className="text-sm text-[#9a9082] group-hover:text-[#f0e9dc] transition-colors">{feat}</span>
            </label>
          ))}
        </div>
      </FilterSection>
    </div>
  );
}

// ─── Mobile Filter Drawer ─────────────────────────────────────────────────────

function MobileFilterDrawer({
  open,
  onClose,
  filters,
  onChange,
  onReset,
  activeCount,
  allBrands,
  allFeatures,
}: {
  open: boolean;
  onClose: () => void;
  filters: Filters;
  onChange: (f: Partial<Filters>) => void;
  onReset: () => void;
  activeCount: number;
  allBrands: string[];
  allFeatures: string[];
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          />
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed left-0 top-0 bottom-0 w-80 bg-[#0e0c0a] border-r border-[rgba(240,233,220,0.06)] z-50 overflow-y-auto p-6 shadow-2xl lg:hidden"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-[#f0e9dc]">Filters</h2>
              <button onClick={onClose} className="p-1 hover:bg-[#151210] rounded-lg transition-colors">
                <X className="w-5 h-5 text-[#9a9082]" />
              </button>
            </div>
            <FilterSidebar filters={filters} onChange={onChange} onReset={onReset} activeCount={activeCount} allBrands={allBrands} allFeatures={allFeatures} />
            <Button variant="primary" size="lg" className="w-full mt-6" onClick={onClose}>
              Show Results
            </Button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── Main Fleet Client Component ──────────────────────────────────────────────

interface FleetClientProps {
  cars: Car[];
  initialQuery?: string;
  initialPickup?: string;
  initialReturn?: string;
}

export function FleetClient({ cars, initialQuery = "", initialPickup = "", initialReturn = "" }: FleetClientProps) {
  const router = useRouter();

  const allBrands = useMemo(() => {
    const set = new Set(cars.map(c => c.brand));
    return Array.from(set).sort();
  }, [cars]);

  const allFeatures = useMemo(() => {
    const set = new Set(cars.flatMap(c => c.features));
    return Array.from(set).sort();
  }, [cars]);
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [sortBy, setSortBy] = useState("featured");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [pickup, setPickup] = useState(initialPickup);
  const [returnDate, setReturnDate] = useState(initialReturn);
  const PER_PAGE = 6;

  const updateFilters = (partial: Partial<Filters>) => {
    setFilters((prev) => ({ ...prev, ...partial }));
    setPage(1);
  };

  const resetFilters = () => {
    setFilters(defaultFilters);
    setPage(1);
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.category !== "all") count++;
    if (filters.brands.length > 0) count++;
    if (filters.seats !== "all") count++;
    if (filters.fuel !== "all") count++;
    if (filters.priceMin || filters.priceMax) count++;
    if (filters.features.length > 0) count++;
    return count;
  }, [filters]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (pickup) params.set("pickup", pickup);
    if (returnDate) params.set("return", returnDate);
    router.replace(`/fleet${params.toString() ? `?${params.toString()}` : ""}`, { scroll: false });
  }

  const filtered = useMemo(() => {
    let result = [...cars];

    // Fuzzy search query
    if (searchQuery.trim()) {
      result = result.filter(c => matchesFuzzy(c, searchQuery));
    }

    if (filters.category !== "all") {
      result = result.filter((c) => c.category === filters.category);
    }
    if (filters.brands.length > 0) {
      result = result.filter((c) => filters.brands.includes(c.brand));
    }
    if (filters.seats !== "all") {
      const minSeats = parseInt(filters.seats);
      result = result.filter((c) => (minSeats === 7 ? c.seats >= 7 : c.seats === minSeats));
    }
    if (filters.fuel !== "all") {
      result = result.filter((c) => c.fuel_type === filters.fuel);
    }
    if (filters.priceMin) {
      result = result.filter((c) => c.daily_rate >= parseInt(filters.priceMin));
    }
    if (filters.priceMax) {
      result = result.filter((c) => c.daily_rate <= parseInt(filters.priceMax));
    }
    if (filters.features.length > 0) {
      result = result.filter((c) =>
        filters.features.every((feat) => c.features.includes(feat))
      );
    }

    switch (sortBy) {
      case "price-asc":
        result.sort((a, b) => a.daily_rate - b.daily_rate);
        break;
      case "price-desc":
        result.sort((a, b) => b.daily_rate - a.daily_rate);
        break;
      case "rating":
        result.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
        break;
      case "newest":
        result.sort((a, b) => b.year - a.year);
        break;
    }

    return result;
  }, [cars, filters, sortBy, searchQuery]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div className="flex flex-col min-h-[100dvh] bg-[#0e0c0a]">
      {/* Header Bar */}
      <div className="sticky top-0 z-30 bg-[#0e0c0a]/95 backdrop-blur-xl border-b border-[rgba(240,233,220,0.06)]">
        {/* Search row */}
        <form onSubmit={handleSearchSubmit} className="max-w-[1440px] mx-auto px-6 lg:px-10 pt-3 pb-0 flex flex-col sm:flex-row gap-2">
          <div className="flex flex-1 items-center gap-2 bg-[#151210] border border-[rgba(240,233,220,0.08)] rounded-xl px-3 py-2 focus-within:border-[#d4a234]/50 transition-colors">
            <MagnifyingGlass className="w-4 h-4 text-[#5c5448] shrink-0" />
            <input
              type="text"
              placeholder="Search by name, brand, city... (typos OK)"
              value={searchQuery}
              onChange={e => { setSearchQuery(e.target.value); setPage(1); }}
              className="bg-transparent text-[#f0e9dc] text-sm placeholder:text-[#5c5448] outline-none flex-1"
            />
            {searchQuery && (
              <button type="button" onClick={() => { setSearchQuery(""); setPage(1); }}>
                <X className="w-3.5 h-3.5 text-[#5c5448] hover:text-[#f0e9dc] transition-colors" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 bg-[#151210] border border-[rgba(240,233,220,0.08)] rounded-xl px-3 py-2 focus-within:border-[#d4a234]/50 transition-colors">
            <CalendarBlank className="w-4 h-4 text-[#d4a234] shrink-0" />
            <input
              type="date"
              value={pickup}
              onChange={e => setPickup(e.target.value)}
              className="bg-transparent text-[#f0e9dc] text-xs font-medium outline-none [color-scheme:dark]"
              title="Pick-up date"
            />
          </div>
          <div className="flex items-center gap-2 bg-[#151210] border border-[rgba(240,233,220,0.08)] rounded-xl px-3 py-2 focus-within:border-[#d4a234]/50 transition-colors">
            <CalendarBlank className="w-4 h-4 text-[#9a9082] shrink-0" />
            <input
              type="date"
              value={returnDate}
              onChange={e => setReturnDate(e.target.value)}
              min={pickup}
              className="bg-transparent text-[#f0e9dc] text-xs font-medium outline-none [color-scheme:dark]"
              title="Return date"
            />
          </div>
          <button
            type="submit"
            className="flex items-center gap-2 bg-[#d4a234] hover:bg-[#b88a28] text-[#0e0c0a] px-5 py-2 rounded-xl font-bold text-sm transition-colors whitespace-nowrap"
          >
            <MagnifyingGlass className="w-4 h-4" /> Search
          </button>
        </form>

        <div className="max-w-[1440px] mx-auto h-14 flex items-center justify-between px-6 lg:px-10">
          {/* Left */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden flex items-center gap-2 text-sm font-medium text-[#9a9082] hover:text-[#d4a234] transition-colors mr-1"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
              {activeFilterCount > 0 && (
                <span className="bg-[#d4a234] text-[#0e0c0a] text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {activeFilterCount}
                </span>
              )}
            </button>
            <h1 className="font-display text-xl font-bold text-[#f0e9dc]">Fleet</h1>
            <span className="hidden sm:inline text-sm text-[#5c5448] bg-[#151210] px-2.5 py-0.5 rounded-full">
              {filtered.length} car{filtered.length !== 1 ? "s" : ""}
              {searchQuery && ` for "${searchQuery}"`}
            </span>
          </div>

          {/* Right */}
          <div className="flex items-center gap-3">
            <select
              value={sortBy}
              onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
              className="text-sm border border-[rgba(240,233,220,0.08)] rounded-lg px-3 py-1.5 bg-[#151210] text-[#9a9082] focus:outline-none focus:border-[#d4a234] transition-colors cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
              <option value="newest">Newest First</option>
            </select>

            <div className="flex items-center gap-1 bg-[#151210] p-1 rounded-lg">
              <button
                onClick={() => setViewMode("grid")}
                className={cn(
                  "p-1.5 rounded-md transition-all duration-150",
                  viewMode === "grid" ? "bg-[#1d1914] shadow-sm text-[#d4a234]" : "text-[#5c5448] hover:text-[#f0e9dc]"
                )}
                title="Grid view"
              >
                <SquaresFour className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={cn(
                  "p-1.5 rounded-md transition-all duration-150",
                  viewMode === "list" ? "bg-[#1d1914] shadow-sm text-[#d4a234]" : "text-[#5c5448] hover:text-[#f0e9dc]"
                )}
                title="List view"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 max-w-[1440px] mx-auto w-full">
        {/* Desktop Sidebar */}
        <aside className="w-72 shrink-0 hidden lg:block border-r border-[rgba(240,233,220,0.06)] bg-[#0e0c0a] p-6 sticky top-[7.5rem] h-[calc(100dvh-7.5rem)] overflow-y-auto">
          <FilterSidebar
            filters={filters}
            onChange={updateFilters}
            onReset={resetFilters}
            activeCount={activeFilterCount}
            allBrands={allBrands}
            allFeatures={allFeatures}
          />
        </aside>

        {/* Mobile Drawer */}
        <MobileFilterDrawer
          open={mobileFiltersOpen}
          onClose={() => setMobileFiltersOpen(false)}
          filters={filters}
          onChange={updateFilters}
          onReset={resetFilters}
          activeCount={activeFilterCount}
          allBrands={allBrands}
          allFeatures={allFeatures}
        />

        {/* Main Content */}
        <main className="flex-1 p-6">
          {/* Active filters pills */}
          {activeFilterCount > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-wrap gap-2 mb-4"
            >
              {filters.category !== "all" && (
                <span className="flex items-center gap-1 bg-[rgba(212,162,52,0.1)] text-[#d4a234] text-xs font-medium px-2.5 py-1 rounded-full">
                  {filters.category}
                  <button onClick={() => updateFilters({ category: "all" })}><X className="w-3 h-3" /></button>
                </span>
              )}
              {filters.brands.map((b) => (
                <span key={b} className="flex items-center gap-1 bg-[rgba(212,162,52,0.1)] text-[#d4a234] text-xs font-medium px-2.5 py-1 rounded-full">
                  {b}
                  <button onClick={() => updateFilters({ brands: filters.brands.filter((x) => x !== b) })}><X className="w-3 h-3" /></button>
                </span>
              ))}
              {filters.fuel !== "all" && (
                <span className="flex items-center gap-1 bg-[rgba(212,162,52,0.1)] text-[#d4a234] text-xs font-medium px-2.5 py-1 rounded-full">
                  {filters.fuel}
                  <button onClick={() => updateFilters({ fuel: "all" })}><X className="w-3 h-3" /></button>
                </span>
              )}
              <button onClick={resetFilters} className="text-xs text-[#9a9082] hover:text-[#d4a234] underline transition-colors">
                Clear all
              </button>
            </motion.div>
          )}

          {/* Date banner */}
          {(pickup || returnDate) && (
            <div className="flex items-center gap-2 mb-4 px-3 py-2 bg-[rgba(212,162,52,0.06)] border border-[rgba(212,162,52,0.15)] rounded-xl text-xs text-[#d4a234]">
              <CalendarBlank className="w-3.5 h-3.5 shrink-0" />
              <span>
                {pickup && returnDate
                  ? `Showing cars — check individual availability for ${pickup} to ${returnDate}`
                  : pickup
                  ? `Pick-up from ${pickup} selected`
                  : `Return by ${returnDate} selected`}
              </span>
            </div>
          )}

          {/* No results */}
          {filtered.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center py-24 text-center"
            >
              <div className="w-16 h-16 bg-[#151210] rounded-full flex items-center justify-center mb-4">
                <MagnifyingGlass className="w-7 h-7 text-[#3c342c]" />
              </div>
              <h3 className="font-display text-lg font-bold text-[#f0e9dc] mb-2">
                {searchQuery ? `No cars found for "${searchQuery}"` : "No cars match your filters"}
              </h3>
              <p className="text-sm text-[#9a9082] mb-6">
                {searchQuery
                  ? "Try a different spelling or search by brand (e.g. BMW, Audi, Tesla)"
                  : "Try adjusting your search criteria to see more results."}
              </p>
              <Button variant="outline" onClick={() => { resetFilters(); setSearchQuery(""); }}>
                Clear All
              </Button>
            </motion.div>
          ) : (
            <>
              {/* Grid / List */}
              <AnimatePresence mode="wait">
                {viewMode === "grid" ? (
                  <motion.div
                    key="grid"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
                  >
                    {paginated.map((car, i) => (
                      <motion.div
                        key={car.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05, duration: 0.3 }}
                      >
                        <CarGridCard car={car} />
                      </motion.div>
                    ))}
                  </motion.div>
                ) : (
                  <motion.div
                    key="list"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col gap-4"
                  >
                    {paginated.map((car, i) => (
                      <motion.div
                        key={car.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05, duration: 0.3 }}
                      >
                        <CarListCard car={car} />
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 text-sm font-medium rounded-lg border border-[rgba(240,233,220,0.08)] bg-[#151210] text-[#9a9082] hover:border-[#d4a234] hover:text-[#d4a234] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    Previous
                  </button>
                  {Array.from({ length: totalPages }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setPage(i + 1)}
                      className={cn(
                        "w-9 h-9 text-sm font-medium rounded-lg border transition-all",
                        page === i + 1
                          ? "bg-[#d4a234] text-[#0e0c0a] border-[#d4a234]"
                          : "bg-[#151210] text-[#9a9082] border-[rgba(240,233,220,0.08)] hover:border-[#d4a234] hover:text-[#d4a234]"
                      )}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-4 py-2 text-sm font-medium rounded-lg border border-[rgba(240,233,220,0.08)] bg-[#151210] text-[#9a9082] hover:border-[#d4a234] hover:text-[#d4a234] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    Next
                  </button>
                </div>
              )}

              {/* Results count */}
              <p className="text-center text-xs text-[#5c5448] mt-4">
                Showing {Math.min((page - 1) * PER_PAGE + 1, filtered.length)}-{Math.min(page * PER_PAGE, filtered.length)} of {filtered.length} results
              </p>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
