import { FEATURED_CARS } from "@/lib/mock-data";
import { FleetClient } from "./FleetClient";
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

async function getFleetCars(): Promise<Car[]> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/cars/?page_size=100&ordering=brand,model`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return FEATURED_CARS;
    const data = await res.json();
    const results: Car[] = (data.results ?? []).map(mapCar);
    return results.length > 0 ? results : FEATURED_CARS;
  } catch {
    return FEATURED_CARS;
  }
}

export const metadata = {
  title: "Fleet | VELOX",
  description: "Browse our premium fleet of luxury vehicles. Filter by category, brand, fuel type, and more.",
};

export default async function FleetPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const [cars, sp] = await Promise.all([getFleetCars(), searchParams]);
  return (
    <FleetClient
      cars={cars}
      initialQuery={sp.q ?? ""}
      initialPickup={sp.pickup ?? ""}
      initialReturn={sp.return ?? ""}
    />
  );
}
