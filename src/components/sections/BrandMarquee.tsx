const BRANDS = [
  "BMW",
  "Mercedes-Benz",
  "Porsche",
  "Audi",
  "Ferrari",
  "Tesla",
  "Lamborghini",
  "Bentley",
  "Maserati",
  "Rolls-Royce",
  "Aston Martin",
  "McLaren",
]

export function BrandMarquee() {
  return (
    <div className="overflow-hidden bg-[#0e0c0a] border-y border-[rgba(240,233,220,0.05)] py-4">
      <div className="flex gap-0 animate-marquee">
        {[...BRANDS, ...BRANDS].map((brand, i) => (
          <span
            key={`${brand}-${i}`}
            className="inline-flex items-center whitespace-nowrap"
          >
            <span className="text-xs font-semibold tracking-[0.25em] text-[#5c5448] uppercase px-6">
              {brand}
            </span>
            <span className="text-[#d4a234]/40 text-xs">·</span>
          </span>
        ))}
      </div>
    </div>
  )
}
