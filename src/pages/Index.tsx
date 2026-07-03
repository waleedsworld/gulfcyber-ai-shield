import Header from "@/components/Header"
import HeroSection from "@/components/HeroSection"
import HeroSectionB from "@/components/HeroSectionB"
import { useVariant } from "@/hooks/useVariant"
import FeaturesSection from "@/components/FeaturesSection"
import WhySection from "@/components/WhySection"
import TestingSection from "@/components/TestingSection"
import TestimonialsSection from "@/components/TestimonialsSection"
import CTASection from "@/components/CTASection"
import Footer from "@/components/Footer"

const Index = () => {
  const variant = useVariant();
  return (
    <div className="min-h-screen bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-md focus:bg-cyber-teal focus:px-4 focus:py-2 focus:text-cyber-dark focus:font-semibold"
      >
        Skip to main content
      </a>
      <Header />
      <main id="main-content">
        {variant === "b" ? <HeroSectionB /> : <HeroSection />}
        <FeaturesSection />
        <WhySection />
        <TestingSection />
        <TestimonialsSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
