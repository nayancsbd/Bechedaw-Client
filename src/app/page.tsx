import { Package, ShoppingBag, Users } from "lucide-react";
import { ListingCard } from "@/components/listings/ListingCard";
import { ListingCardSkeleton } from "@/components/listings/ListingCardSkeleton";
import { ConditionBadge } from "@/components/shared/ConditionBadge";
import { Logo } from "@/components/shared/Logo";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { StatCard } from "@/components/shared/StatCard";
import { StatusBadge } from "@/components/shared/StatusBadge";

const SAMPLE_LISTING = {
  id: "preview-1",
  title: "MacBook Air M1 256GB (Space Gray)",
  description:
    "Lightly used MacBook Air M1 with 94% battery health, original charger, and clean screen.",
  images: [
    "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80",
  ],
  price: 74500,
  categoryName: "Electronics",
  condition: "like-new" as const,
  location: "Dhaka",
  isFeatured: true,
};

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-4 py-12 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E7EB] pb-6">
        <Logo size="lg" />
        <p className="text-sm font-medium text-[#6B7280]">
          Fresh Market UI Foundation Ready
        </p>
      </header>

      <section className="space-y-4">
        <SectionHeading
          eyebrow="Design Tokens"
          title="Fresh Market Components"
          subtitle="Base ShadCN UI + Bechedaw reusable components ready for integration."
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard label="Active Listings" value={16} icon={Package} tone="primary" />
          <StatCard label="Community Buyers" value={3} icon={Users} tone="info" />
          <StatCard label="Verified Orders" value={4} icon={ShoppingBag} tone="accent" />
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <StatusBadge status="pending" />
          <StatusBadge status="approved" />
          <StatusBadge status="confirmed" />
          <StatusBadge status="shipped" />
          <StatusBadge status="delivered" />
          <StatusBadge status="paid" />
          <StatusBadge status="rejected" />
          <StatusBadge status="refunded" />
          <ConditionBadge condition="new" />
          <ConditionBadge condition="like-new" />
          <ConditionBadge condition="used" />
          <ConditionBadge condition="refurbished" />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <ListingCard listing={SAMPLE_LISTING} />
        <ListingCardSkeleton />
      </section>
    </main>
  );
}
