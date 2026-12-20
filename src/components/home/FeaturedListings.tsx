"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { ListingCard } from "@/components/listings/ListingCard";
import { ListingCardSkeleton } from "@/components/listings/ListingCardSkeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { buttonVariants } from "@/components/ui/button";
import { useFetch } from "@/hooks/useFetch";
import { cn } from "@/lib/utils";
import type { ListingItem } from "@/types/marketplace";

export function FeaturedListings() {
  const { data, error, isLoading, refetch } = useFetch<ListingItem[]>(
    "/api/listings/featured",
    { auth: false },
  );

  const items = (data ?? []).slice(0, 8);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Handpicked Deals"
        title="Featured Listings"
        subtitle="Top verified pre-owned finds curated by our marketplace team."
        action={
          <Link
            href="/listings"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-9 rounded-lg border-[#E5E7EB] bg-white px-4 text-sm font-semibold text-[#1F2937] hover:bg-[#F3F4F2]",
            )}
          >
            View All
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        }
      />

      <div className="mt-8">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <ListingCardSkeleton key={idx} />
            ))}
          </div>
        ) : error ? (
          <ErrorState
            title="Could not load featured listings"
            message={error.message}
            onRetry={() => void refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            title="No featured listings yet"
            description="Check back soon or browse all available pre-owned goods across our categories."
            action={
              <Link
                href="/listings"
                className={cn(
                  buttonVariants({ variant: "default" }),
                  "h-9 rounded-lg bg-[#0F766E] px-5 text-sm font-semibold text-white hover:bg-[#115E59]",
                )}
              >
                Browse All Listings
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((listing, idx) => (
              <motion.div
                key={listing.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{
                  duration: 0.35,
                  delay: Math.min(idx * 0.04, 0.24),
                  ease: "easeOut",
                }}
                className="h-full"
              >
                <ListingCard listing={listing} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
