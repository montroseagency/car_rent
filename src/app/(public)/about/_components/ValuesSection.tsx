import {
  Wrench,
  Eye,
  Headset,
  Heart,
} from "@phosphor-icons/react/dist/ssr";

const values = [
  {
    Icon: Wrench,
    title: "Precision",
    description:
      "Every vehicle passes a 120-point inspection before and after each rental. Immaculate condition is not a promise, it is a process.",
  },
  {
    Icon: Eye,
    title: "Transparency",
    description:
      "No hidden fees. No surprises on the final invoice. The price you see at booking is the price you pay.",
  },
  {
    Icon: Headset,
    title: "Reliability",
    description:
      "Our support team is available around the clock, 365 days a year. Roadside assistance or a last-minute extension, one call away.",
  },
  {
    Icon: Heart,
    title: "Passion",
    description:
      "We are car people first. Every vehicle is chosen because it offers something special to the driver. That enthusiasm shapes everything we do.",
  },
];

export function ValuesSection() {
  return (
    <section className="bg-[#0e0c0a] py-20 border-t border-[rgba(240,233,220,0.04)]">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
        <div className="max-w-xl mb-12">
          <h2 className="font-display font-bold text-4xl lg:text-5xl text-[#f0e9dc]">
            What We Stand For
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {values.map(({ Icon, title, description }) => (
            <div
              key={title}
              className="bg-[#151210] rounded-2xl p-8 border border-[rgba(240,233,220,0.06)] hover:border-[rgba(212,162,52,0.2)] transition-colors"
            >
              <span className="w-11 h-11 rounded-xl bg-[rgba(212,162,52,0.1)] border border-[rgba(212,162,52,0.15)] flex items-center justify-center mb-5">
                <Icon weight="fill" className="w-5 h-5 text-[#d4a234]" />
              </span>
              <h3 className="font-display font-bold text-xl text-[#f0e9dc] mb-3">
                {title}
              </h3>
              <p className="text-[#9a9082] text-sm leading-relaxed">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
