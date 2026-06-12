import { Navbar } from "@/components/layout/Navbar"
import { Footer } from "@/components/layout/Footer"
import { HeroSection } from "@/components/sections/HeroSection"
import { BrandMarquee } from "@/components/sections/BrandMarquee"
import { FleetPreviewSection } from "@/components/sections/FleetPreviewSection"
import { WhyVeloxSection } from "@/components/sections/WhyVeloxSection"
import { HowItWorksSection } from "@/components/sections/HowItWorksSection"
import { TestimonialsSection } from "@/components/sections/TestimonialsSection"

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-[100dvh] bg-[#0e0c0a]">
      <Navbar transparent={true} />
      <main>
        <HeroSection />
        <BrandMarquee />
        <FleetPreviewSection />
        <WhyVeloxSection />
        <HowItWorksSection />
        <TestimonialsSection />
      </main>
      <Footer />
    </div>
  )
}
