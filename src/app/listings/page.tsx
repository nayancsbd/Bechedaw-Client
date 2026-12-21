import type { Metadata } from "next";
import { Suspense } from "react";
import { BrowseListingsClient } from "@/components/listings/BrowseListingsClient";
import { ListingCardSkeleton } from "@/components/listings/ListingCardSkeleton";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Browse Listings | Bechedaw.com",
  description:
    "Explore verified pre-owned goods across Bangladesh. Filter by category, price, condition, and location.",
};

function ListingsPageFallback() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-8 space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-72" />
        <Skeleton className="h-5 w-full max-w-xl" />
      </div>
      <div className="flex flex-col gap-8 lg:flex-row">
        <div className="hidden lg:block lg:w-72 lg:shrink-0">
          <Skeleton className="h-[520px] w-full rounded-xl" />
        </div>
        <div className="flex-1 space-y-5">
          <Skeleton className="h-16 w-full rounded-xl" />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <ListingCardSkeleton key={idx} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ListingsPage() {
  return (
    <Suspense fallback={<ListingsPageFallback />}>
      <BrowseListingsClient />
    </Suspense>
  );
}
