import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  CalendarBlank,
  Users,
  GasPump,
  GearSix,
  Door,
  Tag,
  Engine,
  RoadHorizon,
  CheckCircle,
  Star,
  ArrowLeft,
  CaretRight,
} from "@phosphor-icons/react/dist/ssr";
import { FEATURED_CARS } from "@/lib/mock-data";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { BookingPanel } from "@/components/cars/BookingPanel";
import { ImageGallery } from "@/components/cars/ImageGallery";
import { AvailabilityCalendar } from "@/components/cars/AvailabilityCalendar";
import { ReviewSection } from "@/components/cars/ReviewSection";
import type { Car } from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

function mapCar(c: Record<string, unknown>): Car {
  const images = Array.isArray(c.images) && c.images.length > 0
    ? (c.images as string[]).map(img =>
        img.startsWith("http") ? img :
        img.startsWith("/media/") ? img :    // served via Next.js /media rewrite proxy
        `${API_BASE}${img}`
      )
    : [`https://picsum.photos/seed/${String(c.license_plate ?? c.id)}/800/500`];
  return {
    id:            String(c.id),
    name:          String(c.name),
    brand:         String(c.brand),
    model:         String(c.model),
    year:          Number(c.year),
    category:      c.category as Car["category"],
    fuel_type:     c.fuel_type as Car["fuel_type"],
    transmission:  (c.transmission === "automatic" ? "auto" : c.transmission) as Car["transmission"],
    seats:         Number(c.seats),
    doors:         Number(c.doors),
    daily_rate:    Number(c.daily_rate),
    deposit_amount: Number(c.deposit_amount),
    mileage:       Number(c.mileage) || 0,
    license_plate: String(c.license_plate),
    status:        c.status as Car["status"],
    features:      Array.isArray(c.features) ? c.features as string[] : [],
    images,
    rating:        c.avg_rating ? Number(c.avg_rating) : undefined,
    reviews_count: Number(c.reviews_count) || 0,
  };
}

async function getCar(id: string): Promise<Car | null> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/cars/${id}/`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    return mapCar(await res.json());
  } catch {
    return null;
  }
}

async function getSimilarCars(car: Car): Promise<Car[]> {
  try {
    const res = await fetch(
      `${API_BASE}/api/v1/cars/?category=${car.category}&page_size=20`,
      { next: { revalidate: 60 } }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data.results ?? [])
      .map(mapCar)
      .filter((c: Car) => c.id !== car.id)
      .slice(0, 4);
  } catch {
    return FEATURED_CARS.filter(c => c.id !== car.id && c.category === car.category).slice(0, 4);
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const car = await getCar(id);
  if (!car) return { title: "Car Not Found | VELOX" };
  return {
    title: `${car.name} | VELOX Fleet`,
    description: `Rent the ${car.year} ${car.name} for ${formatPrice(car.daily_rate)}/day.`,
  };
}


function SpecItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="bg-[#F4F6F9] rounded-lg p-4 flex flex-col gap-2">
      <div className="flex items-center gap-2 text-[#C0392B]">{icon}</div>
      <div className="text-xs text-[#4A5568] uppercase tracking-wide">{label}</div>
      <div className="font-semibold text-[#1A202C] text-sm">{value}</div>
    </div>
  );
}

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} weight={i < Math.floor(rating) ? "fill" : "regular"}
          className={i < Math.floor(rating) ? "text-amber-400 w-4 h-4" : "text-gray-300 w-4 h-4"} />
      ))}
    </div>
  );
}

function SimilarCarCard({ car }: { car: Car }) {
  return (
    <Link href={`/cars/${car.id}`}
      className="shrink-0 w-72 bg-white rounded-xl shadow-sm hover:shadow-md overflow-hidden group transition-shadow duration-300">
      <div className="relative h-44 overflow-hidden">
        <Image src={car.images[0]} alt={car.name} fill sizes="288px"
          className="object-cover group-hover:scale-105 transition-transform duration-500" />
        <div className="absolute top-3 right-3 bg-[#1A1A2E]/90 backdrop-blur-sm text-white px-2.5 py-1 rounded-lg">
          <span className="text-xs font-medium">{formatPrice(car.daily_rate)}/day</span>
        </div>
      </div>
      <div className="p-4">
        <h4 className="font-display font-bold text-[#1A202C] text-base">{car.name}</h4>
        <p className="text-xs text-[#4A5568] mt-0.5">{car.year}</p>
        <div className="flex items-center justify-between mt-3">
          {car.rating && (
            <div className="flex items-center gap-1">
              <Star weight="fill" className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-xs text-[#4A5568]">{car.rating.toFixed(1)}</span>
            </div>
          )}
          <span className="text-xs text-[#C0392B] font-semibold flex items-center gap-0.5">
            View <CaretRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export default async function CarDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let car = await getCar(id);
  // Fall back to mock data if API is down
  if (!car) {
    const mock = FEATURED_CARS.find(c => c.id === id);
    if (!mock) notFound();
    car = mock;
  }

  const similar = await getSimilarCars(car);

  const fuelLabel: Record<string, string> = { petrol: "Petrol", diesel: "Diesel", electric: "Electric", hybrid: "Hybrid" };
  const categoryLabel: Record<string, string> = { economy: "Economy", premium: "Premium", suv: "SUV", luxury: "Luxury", van: "Van" };

  return (
    <div className="bg-[#F4F6F9] min-h-[100dvh]">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-8">
        <nav className="flex items-center gap-2 text-sm text-[#4A5568] mb-6">
          <Link href="/" className="hover:text-[#C0392B] transition-colors">Home</Link>
          <CaretRight className="w-3.5 h-3.5" />
          <Link href="/fleet" className="hover:text-[#C0392B] transition-colors">Fleet</Link>
          <CaretRight className="w-3.5 h-3.5" />
          <span className="text-[#1A202C] font-medium truncate">{car.name}</span>
        </nav>

        <Link href="/fleet"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#4A5568] hover:text-[#C0392B] transition-colors mb-8 group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" /> All Cars
        </Link>

        <div className="flex items-start justify-between gap-4 mb-8 flex-wrap">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="font-display text-3xl lg:text-4xl font-bold text-[#1A202C]">{car.name}</h1>
              <Badge variant={car.status === "available" ? "success" : car.status === "rented" ? "warning" : "default"}>
                {car.status}
              </Badge>
            </div>
            <p className="text-[#4A5568] mt-1">{car.year} &middot; {car.brand} &middot; {categoryLabel[car.category] ?? car.category}</p>
          </div>
          {car.rating && (
            <div className="flex items-center gap-2 bg-white rounded-xl px-4 py-2.5 shadow-sm border border-[#E2E8F0]">
              <Stars rating={car.rating} />
              <span className="font-bold text-[#1A202C]">{car.rating.toFixed(1)}</span>
              {car.reviews_count ? <span className="text-xs text-[#4A5568]">({car.reviews_count} reviews)</span> : null}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">

            <ImageGallery images={car.images} alt={car.name} />

            <section>
              <h2 className="font-display text-xl font-bold text-[#1A202C] mb-4">Specifications</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <SpecItem icon={<CalendarBlank weight="fill" className="w-5 h-5" />} label="Year" value={String(car.year)} />
                <SpecItem icon={<Users weight="fill" className="w-5 h-5" />} label="Seats" value={`${car.seats} passengers`} />
                <SpecItem icon={<GasPump weight="fill" className="w-5 h-5" />} label="Fuel" value={fuelLabel[car.fuel_type] ?? car.fuel_type} />
                <SpecItem icon={<GearSix weight="fill" className="w-5 h-5" />} label="Transmission" value={car.transmission === "auto" ? "Automatic" : "Manual"} />
                <SpecItem icon={<Door weight="fill" className="w-5 h-5" />} label="Doors" value={`${car.doors} doors`} />
                <SpecItem icon={<Tag weight="fill" className="w-5 h-5" />} label="Category" value={categoryLabel[car.category] ?? car.category} />
                <SpecItem icon={<Engine weight="fill" className="w-5 h-5" />} label="Engine" value={car.fuel_type === "electric" ? "Electric Motor" : "Turbocharged"} />
                <SpecItem icon={<RoadHorizon weight="fill" className="w-5 h-5" />} label="Mileage" value={`${car.mileage.toLocaleString()} km`} />
              </div>
            </section>

            {car.features.length > 0 && (
              <section>
                <h2 className="font-display text-xl font-bold text-[#1A202C] mb-4">Features</h2>
                <div className="flex flex-wrap gap-2.5">
                  {car.features.map(feat => (
                    <div key={feat} className="flex items-center gap-2 bg-white border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#1A202C] shadow-sm">
                      <CheckCircle weight="fill" className="w-4 h-4 text-[#C0392B] shrink-0" />
                      {feat}
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section>
              <h2 className="font-display text-xl font-bold text-[#1A202C] mb-4">Availability</h2>
              <AvailabilityCalendar carId={car.id} />
            </section>

            <ReviewSection carId={car.id} rating={car.rating} />
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <BookingPanel car={car} />
            </div>
          </div>
        </div>

        {similar.length > 0 && (
          <section className="mt-16">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-2xl font-bold text-[#1A202C]">Similar Cars</h2>
              <Link href="/fleet" className="text-sm font-medium text-[#C0392B] hover:text-[#a93226] flex items-center gap-1 transition-colors">
                View all <CaretRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="flex gap-5 overflow-x-auto pb-4">
              {similar.map(c => <SimilarCarCard key={c.id} car={c} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
