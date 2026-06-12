import Link from "next/link";
import {
  FacebookLogo,
  InstagramLogo,
  TwitterLogo,
  LinkedinLogo,
  Phone,
  Envelope,
  MapPin,
  Car,
} from "@phosphor-icons/react/dist/ssr";

const footerLinks = {
  Company: [
    { label: "About Us",  href: "/about" },
    { label: "Pricing",   href: "/pricing" },
    { label: "Careers",   href: "#" },
    { label: "Press",     href: "#" },
  ],
  Fleet: [
    { label: "Economy",   href: "/fleet?category=economy" },
    { label: "Premium",   href: "/fleet?category=premium" },
    { label: "SUVs",      href: "/fleet?category=suv" },
    { label: "Luxury",    href: "/fleet?category=luxury" },
  ],
  Support: [
    { label: "Help Center",          href: "#" },
    { label: "Contact Us",           href: "/about#contact" },
    { label: "Live Chat",            href: "#" },
    { label: "Roadside Assistance",  href: "#" },
  ],
  Legal: [
    { label: "Privacy Policy",   href: "#" },
    { label: "Terms of Service", href: "#" },
    { label: "Cookie Policy",    href: "#" },
    { label: "Rental Agreement", href: "#" },
  ],
};

const socialIcons = [
  { Icon: FacebookLogo, label: "Facebook" },
  { Icon: InstagramLogo, label: "Instagram" },
  { Icon: TwitterLogo,   label: "Twitter" },
  { Icon: LinkedinLogo,  label: "LinkedIn" },
];

export function Footer() {
  return (
    <footer className="bg-[#0e0c0a] border-t border-[rgba(240,233,220,0.06)] text-[#f0e9dc]">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10">

        {/* Main grid */}
        <div className="py-16 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 lg:gap-10">

          {/* Brand */}
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <div className="flex items-center gap-2.5 mb-5">
              <span className="w-8 h-8 bg-[#d4a234] rounded-lg flex items-center justify-center">
                <Car weight="fill" className="w-4 h-4 text-[#0e0c0a]" />
              </span>
              <span className="font-display font-bold text-lg tracking-tight text-[#f0e9dc]">
                VELOX
              </span>
            </div>
            <p className="text-[#5c5448] text-sm leading-relaxed mb-6 max-w-[200px]">
              Premium car rental for drivers who demand more.
            </p>
            <div className="space-y-2.5 text-sm text-[#5c5448]">
              <div className="flex items-center gap-2">
                <Phone weight="fill" className="w-3.5 h-3.5 text-[#d4a234] shrink-0" />
                <span>+1 (800) 835-6901</span>
              </div>
              <div className="flex items-center gap-2">
                <Envelope weight="fill" className="w-3.5 h-3.5 text-[#d4a234] shrink-0" />
                <span>hello@velox-rentals.com</span>
              </div>
            </div>
            <div className="flex gap-2.5 mt-6">
              {socialIcons.map(({ Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="w-9 h-9 rounded-lg border border-[rgba(240,233,220,0.08)] flex items-center justify-center text-[#5c5448] hover:text-[#d4a234] hover:border-[rgba(212,162,52,0.3)] transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section}>
              <h4 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#3c342c] mb-5">
                {section}
              </h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-[#5c5448] hover:text-[#d4a234] transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="border-t border-[rgba(240,233,220,0.05)] py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#3c342c]">
          <span>&copy; {new Date().getFullYear()} VELOX Rentals. All rights reserved.</span>
          <span className="flex items-center gap-1.5">
            <MapPin weight="fill" className="w-3 h-3" />
            Available in 40+ cities worldwide
          </span>
        </div>
      </div>
    </footer>
  );
}
