"use client";

import { ArrowRight, LayoutGrid } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useFetch } from "@/hooks/useFetch";
import { cn } from "@/lib/utils";
import type { CategoryItem } from "@/types/marketplace";

export function PopularCategories() {
  const { data, error, isLoading, refetch } = useFetch<CategoryItem[]>(
    "/api/categories",
    { auth: false },
  );

  const categories = (data ?? []).slice(0, 8);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Explore by Type"
        title="Popular Categories"
        subtitle="Jump directly into the pre-owned categories our community loves most."
        action={
          <Link
            href="/categories"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-9 rounded-lg border-[#E5E7EB] bg-white px-4 text-sm font-semibold text-[#1F2937] hover:bg-[#F3F4F2]",
            )}
          >
            All Categories
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        }
      />

      <div className="mt-8">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-sm"
              >
                <Skeleton className="aspect-[4/3] w-full rounded-none" />
                <div className="space-y-2 p-4">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <ErrorState
            title="Could not load categories"
            message={error.message}
            onRetry={() => void refetch()}
          />
        ) : categories.length === 0 ? (
          <EmptyState
            icon={LayoutGrid}
            title="No categories available"
            description="Categories will appear here as soon as they are activated."
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {categories.map((cat, idx) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.24) }}
              >
                <Link
                  href={`/categories/${cat.id}`}
                  className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0F766E]/40 hover:shadow-md"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F3F4F2]">
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <h3 className="text-sm font-bold text-[#1F2937] sm:text-base">
                      {cat.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#0F766E]">
                      {cat.listingCount ?? 0} active{" "}
                      {(cat.listingCount ?? 0) === 1 ? "listing" : "listings"}
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
