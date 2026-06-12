import Image from "next/image";
import { Metadata } from "next";
import { ContactForm } from "./_components/ContactForm";
import { FaqAccordion } from "./_components/FaqAccordion";
import { StatsSection } from "./_components/StatsSection";
import { ValuesSection } from "./_components/ValuesSection";

export const metadata: Metadata = {
  title: "About VELOX | Premium Car Rental",
  description:
    "Learn about VELOX, the premium car rental company built for drivers who demand more.",
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

async function getAnalyticsOverview(): Promise<{ total_cars?: number; total_customers?: number }> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/analytics/overview/`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return {};
    const data = await res.json();
    return { total_cars: data.data?.total_cars, total_customers: data.data?.total_customers };
  } catch {
    return {};
  }
}

export default async function AboutPage() {
  const { total_cars, total_customers } = await getAnalyticsOverview();
  return (
    <>
      {/* Hero */}
      <section className="min-h-[70dvh] relative overflow-hidden flex items-end justify-center">
        <Image
          src="https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=1920&q=90"
          alt="VELOX — driving at dusk on an open road"
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
        {/* Layered gradient: dark bottom for text, subtle top vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e0c0a] via-[#0e0c0a]/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0e0c0a]/40 to-transparent" />

        <div className="relative z-10 text-center px-6 max-w-3xl mx-auto pb-24 pt-32">
          <h1 className="font-display font-bold text-5xl lg:text-7xl text-[#f0e9dc] leading-tight mb-5">
            We Are VELOX
          </h1>
          <p className="text-[#9a9082] text-lg lg:text-xl max-w-lg mx-auto leading-relaxed">
            Founded on a simple belief: driving should be extraordinary.
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="bg-[#0e0c0a] py-20">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="font-display font-bold text-4xl lg:text-5xl text-[#f0e9dc] leading-tight mb-8">
                From a Single Car to 500+
              </h2>
              <div className="space-y-5 text-[#9a9082] leading-relaxed text-base">
                <p>
                  VELOX was founded in 2014 by two automotive engineers who
                  shared a conviction: the rental car industry had traded passion
                  for convenience, and the result was mediocrity at scale. They
                  started with one vehicle, a 2014 BMW 5 Series, and a commitment
                  that every car in their fleet would be maintained to factory
                  specification or better.
                </p>
                <p>
                  Within three years, word of mouth had outpaced every marketing
                  effort. Clients in New York, then Los Angeles, then Miami were
                  requesting VELOX by name. The fleet grew deliberately, not
                  quickly. Every addition was chosen for its character, its
                  condition, and the quality of experience it offered the driver.
                </p>
                <p>
                  Today, VELOX operates across 40 cities with over 500 vehicles
                  ranging from executive sedans to hypercars. The engineering
                  mindset remains at the core: meticulous inspection protocols, a
                  24-hour support infrastructure, and an uncompromising standard
                  that has earned a 4.9 average rating across more than 50,000
                  completed rentals.
                </p>
              </div>
            </div>

            <div className="relative h-[480px] lg:h-[560px] rounded-2xl overflow-hidden">
              <Image
                src="https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=900&q=85"
                alt="Precision-maintained VELOX vehicle"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0e0c0a]/40 to-transparent" />
            </div>
          </div>
        </div>
      </section>

      <StatsSection totalCars={total_cars} totalCustomers={total_customers} />
      <ValuesSection />
      <ContactForm />
      <FaqAccordion />
    </>
  );
}
