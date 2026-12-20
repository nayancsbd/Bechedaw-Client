import { FeaturedListings } from "@/components/home/FeaturedListings";
import { HeroSection } from "@/components/home/HeroSection";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <HeroSection />
      <FeaturedListings />
    </main>
  );
}
