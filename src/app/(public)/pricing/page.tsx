import Image from "next/image";
import Link from "next/link";
import { Metadata } from "next";
import {
  CheckCircle,
  ArrowRight,
  Star,
  Shield,
  Headset,
  Car,
  Clock,
  MapPin,
} from "@phosphor-icons/react/dist/ssr";
import { PricingFaq } from "./_components/PricingFaq";

export const metadata: Metadata = {
  title: "Pricing | VELOX",
  description:
    "Transparent, competitive pricing for every rental. Day rates, weekend deals, and weekly packages.",
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

async function getMinDailyRate(): Promise<number | null> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/cars/?page_size=100&ordering=daily_rate&status=available`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const rates = (data.results ?? []).map((c: { daily_rate: unknown }) => Number(c.daily_rate)).filter((r: number) => r > 0);
    return rates.length > 0 ? Math.min(...rates) : null;
  } catch {
    return null;
  }
}

export default async function PricingPage() {
  const minRate = await getMinDailyRate();
  const dayPrice = minRate ? `From $${Math.floor(minRate)}` : "From $89";
  const weekendPrice = minRate ? `From $${Math.floor(minRate * 3 * 0.75)}` : "From $199";
  const weeklyPrice = minRate ? `From $${Math.floor(minRate * 7 * 0.65)}` : "From $549";

  const plans = [
    {
      id: "day",
      label: "Day Rental",
      price: dayPrice,
      period: "per day",
      description: "Perfect for a single day of freedom. No commitments, full access to our fleet.",
      highlight: false,
      features: [
        "Full fleet access",
        "Unlimited mileage",
        "Basic insurance included",
        "24/7 roadside assistance",
        "Digital key handover",
        "Clean vehicle guarantee",
      ],
      cta: "Browse Cars",
      href: "/fleet",
    },
    {
      id: "weekend",
      label: "Weekend Package",
      price: weekendPrice,
      period: "Fri–Sun",
      description: "Three days of pure driving pleasure. Our most popular choice for weekend escapes.",
      highlight: true,
      features: [
        "Everything in Day Rental",
        "Priority vehicle selection",
        "Free delivery to your hotel",
        "Comprehensive insurance",
        "One free driver add-on",
        "Dedicated weekend support line",
      ],
      cta: "Book a Weekend",
      href: "/fleet",
    },
    {
      id: "weekly",
      label: "Weekly Plan",
      price: weeklyPrice,
      period: "7 days",
      description: "A full week with one of our finest vehicles. Maximum value, zero compromise.",
      highlight: false,
      features: [
        "Everything in Weekend",
        "Vehicle swap at midweek",
        "Airport pickup and return",
        "Premium insurance package",
        "Two free driver add-ons",
        "Personal concierge service",
      ],
      cta: "Book a Week",
      href: "/fleet",
    },
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative min-h-[50dvh] flex items-center overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1920&q=85"
          alt="Porsche 911 on open road"
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0e0c0a] via-[#0e0c0a]/70 to-[#0e0c0a]/30" />
        <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-10 w-full pt-24 pb-16">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#d4a234] mb-5">
            Transparent Pricing
          </p>
          <h1 className="font-display font-bold text-5xl lg:text-7xl text-[#f0e9dc] leading-tight mb-5 max-w-xl">
            Honest Rates.<br />Premium Rides.
          </h1>
          <p className="text-[#9a9082] text-lg max-w-md leading-relaxed">
            No hidden fees, no surprises. Pick a plan and drive.
          </p>
        </div>
      </section>

      {/* Plans */}
      <section className="bg-[#0e0c0a] py-20 lg:py-28">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={[
                  "rounded-2xl p-8 flex flex-col",
                  plan.highlight
                    ? "bg-[#d4a234] text-[#0e0c0a]"
                    : "bg-[#151210] border border-[rgba(240,233,220,0.06)] text-[#f0e9dc]",
                ].join(" ")}
              >
                <div className="mb-6">
                  <p className={`text-xs font-bold uppercase tracking-[0.2em] mb-3 ${plan.highlight ? "text-[#0e0c0a]/60" : "text-[#5c5448]"}`}>
                    {plan.label}
                  </p>
                  <div className="flex items-end gap-2 mb-3">
                    <span className={`font-price text-4xl font-bold ${plan.highlight ? "text-[#0e0c0a]" : "text-[#f0e9dc]"}`}>
                      {plan.price}
                    </span>
                    <span className={`text-sm mb-1 ${plan.highlight ? "text-[#0e0c0a]/60" : "text-[#5c5448]"}`}>
                      {plan.period}
                    </span>
                  </div>
                  <p className={`text-sm leading-relaxed ${plan.highlight ? "text-[#0e0c0a]/75" : "text-[#9a9082]"}`}>
                    {plan.description}
                  </p>
                </div>

                <ul className="flex flex-col gap-3 mb-8 flex-1">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm">
                      <CheckCircle
                        className={`w-4 h-4 mt-0.5 shrink-0 ${plan.highlight ? "text-[#0e0c0a]" : "text-[#d4a234]"}`}
                        weight="fill"
                      />
                      <span className={plan.highlight ? "text-[#0e0c0a]/80" : "text-[#9a9082]"}>
                        {feat}
                      </span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={plan.href}
                  className={[
                    "flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-sm transition-colors active:scale-95",
                    plan.highlight
                      ? "bg-[#0e0c0a] text-[#d4a234] hover:bg-[#151210]"
                      : "bg-[#d4a234] text-[#0e0c0a] hover:bg-[#b88a28]",
                  ].join(" ")}
                >
                  {plan.cta} <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="bg-[#151210] border-y border-[rgba(240,233,220,0.05)] py-14">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
            {[
              { Icon: Shield,    label: "Full Insurance Coverage" },
              { Icon: Car,       label: "500+ Premium Vehicles" },
              { Icon: Clock,     label: "Book in Under 2 Minutes" },
              { Icon: MapPin,    label: "Delivery in 40+ Cities" },
              { Icon: Headset,   label: "24/7 Concierge Support" },
              { Icon: Star,      label: "4.9 Average Rating" },
            ].map(({ Icon, label }) => (
              <div key={label} className="flex flex-col items-center text-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[rgba(212,162,52,0.1)] border border-[rgba(212,162,52,0.15)] flex items-center justify-center">
                  <Icon className="w-5 h-5 text-[#d4a234]" weight="duotone" />
                </div>
                <span className="text-xs text-[#9a9082] leading-tight">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What's included — comparison visual */}
      <section className="bg-[#0e0c0a] py-20 lg:py-28">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Image */}
            <div className="relative h-[400px] lg:h-[520px] rounded-2xl overflow-hidden">
              <Image
                src="https://images.unsplash.com/photo-1555215695-3004980ad54e?w=900&q=85"
                alt="BMW M5 luxury interior detail"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0e0c0a]/60 to-transparent" />
              {/* Rating badge */}
              <div className="absolute bottom-6 left-6 flex items-center gap-2 bg-[rgba(14,12,10,0.85)] backdrop-blur-sm px-4 py-3 rounded-xl border border-[rgba(212,162,52,0.2)]">
                <Star className="w-4 h-4 text-[#d4a234]" weight="fill" />
                <span className="font-price text-lg font-bold text-[#f0e9dc]">4.9</span>
                <span className="text-xs text-[#5c5448]">from 50k+ rentals</span>
              </div>
            </div>

            {/* Text */}
            <div>
              <h2 className="font-display text-4xl lg:text-5xl font-bold text-[#f0e9dc] leading-tight mb-6">
                Every rental includes the essentials.
              </h2>
              <p className="text-[#9a9082] text-base leading-relaxed mb-10 max-w-md">
                We include the things other rental companies charge extra for. You pay the listed rate and nothing more.
              </p>
              <ul className="flex flex-col gap-4">
                {[
                  "Unlimited mileage on all plans",
                  "24/7 roadside assistance, nationwide",
                  "Clean, inspected vehicle at pickup",
                  "Full fuel tank at handover",
                  "Digital contract, no paper queues",
                  "Free cancellation up to 24 hours before",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm text-[#9a9082]">
                    <CheckCircle className="w-4 h-4 text-[#d4a234] shrink-0" weight="fill" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <PricingFaq />

      {/* Final CTA */}
      <section className="relative overflow-hidden bg-[#151210] border-t border-[rgba(240,233,220,0.05)] py-20">
        <Image
          src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1600&q=80"
          alt="Open road at sunset"
          fill
          className="object-cover object-center opacity-20"
          sizes="100vw"
        />
        <div className="relative z-10 text-center px-6">
          <h2 className="font-display text-4xl lg:text-5xl font-bold text-[#f0e9dc] mb-5">
            Ready to drive?
          </h2>
          <p className="text-[#9a9082] text-base mb-10 max-w-sm mx-auto">
            Browse the full fleet and book your car in under 2 minutes.
          </p>
          <Link
            href="/fleet"
            className="inline-flex items-center gap-2 bg-[#d4a234] hover:bg-[#b88a28] text-[#0e0c0a] font-bold px-10 py-4 rounded-xl text-sm transition-colors active:scale-95 group"
          >
            Browse Fleet <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </section>
    </>
  );
}
