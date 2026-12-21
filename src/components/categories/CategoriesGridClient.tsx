"use client";

import { ArrowRight, LayoutGrid } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useFetch } from "@/hooks/useFetch";
import type { CategoryItem } from "@/types/marketplace";

export function CategoriesGridClient() {
  const { data, error, isLoading, refetch } = useFetch<CategoryItem[]>(
    "/api/categories",
    { auth: false },
  );

  const categories = data ?? [];

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="flex h-full flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-sm"
          >
            <Skeleton className="aspect-[4/3] w-full rounded-none" />
            <div className="space-y-2.5 p-5">
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="mt-3 h-5 w-24 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Could not load categories"
        message={error.message}
        onRetry={() => void refetch()}
      />
    );
  }

  if (categories.length === 0) {
    return (
      <EmptyState
        icon={LayoutGrid}
        title="No active categories yet"
        description="Categories will appear here once they are added and activated."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {categories.map((cat, idx) => {
        const count = cat.listingCount ?? 0;
        return (
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: Math.min(idx * 0.04, 0.24) }}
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
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-bold text-[#1F2937] transition-colors group-hover:text-[#0F766E]">
                    {cat.name}
                  </h2>
                  <Badge className="shrink-0 rounded-full bg-[#CCFBF1] px-2.5 py-0.5 text-[11px] font-semibold text-[#0F766E] hover:bg-[#CCFBF1]">
                    {count} {count === 1 ? "item" : "items"}
                  </Badge>
                </div>

                <p className="mt-2 line-clamp-2 min-h-[2.5rem] text-sm leading-relaxed text-[#6B7280]">
                  {cat.description}
                </p>

                <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-[#0F766E]">
                  Explore {cat.name}
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </Link>
          </motion.div>
        );
      })}
    </div>
  );
}
