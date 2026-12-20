import { FeaturedListings } from "@/components/home/FeaturedListings";
import { FinalCtaBand } from "@/components/home/FinalCtaBand";
import { HeroSection } from "@/components/home/HeroSection";
import { HowItWorks } from "@/components/home/HowItWorks";
import { PopularCategories } from "@/components/home/PopularCategories";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <HeroSection />
      <FeaturedListings />
      <HowItWorks />
      <PopularCategories />
      <WhyChooseUs />
      <TestimonialsSection />
      <FinalCtaBand />
    </main>
  );
}
