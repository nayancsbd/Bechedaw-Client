"use client";

import { Heart, MapPin, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { ListingCardSkeleton } from "@/components/listings/ListingCardSkeleton";
import { ConditionBadge } from "@/components/shared/ConditionBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PriceTag } from "@/components/shared/PriceTag";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api, ApiClientError } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { ListingItem } from "@/types/marketplace";

export function UserWishlistClient() {
  const [items, setItems] = useState<ListingItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const loadWishlist = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.get<ListingItem[]>("/api/wishlist");
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Could not load your wishlist.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const run = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await api.get<ListingItem[]>("/api/wishlist");
        if (active) setItems(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Could not load your wishlist.",
        );
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, []);

  const handleRemove = async (listingId: string) => {
    if (removingId) return;
    const snapshot = items;
    setRemovingId(listingId);
    setItems((prev) => prev.filter((item) => item.id !== listingId));

    try {
      await api.delete(`/api/wishlist/${listingId}`);
      toast.success("Removed from your wishlist.");
    } catch (err) {
      setItems(snapshot);
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not remove item from wishlist.",
      );
    } finally {
      setRemovingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <ListingCardSkeleton key={idx} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Could not load wishlist"
        message={error}
        onRetry={() => void loadWishlist()}
      />
    );
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-[#6B7280]">
        {items.length} saved {items.length === 1 ? "item" : "items"} in your
        wishlist.
      </p>

      {items.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Tap the heart icon on any listing to save it here for later."
          action={
            <Link
              href="/listings"
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-9 rounded-lg bg-[#0F766E] px-5 text-sm font-semibold text-white hover:bg-[#115E59]",
              )}
            >
              Browse Listings
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => (
            <Card
              key={item.id}
              className="flex h-full flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white py-0 shadow-sm"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F3F4F2]">
                <Image
                  src={item.images?.[0] || "/file.svg"}
                  alt={item.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover"
                />
              </div>

              <CardContent className="flex flex-1 flex-col p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-medium text-[#6B7280]">
                    {item.categoryName}
                  </span>
                  <ConditionBadge condition={item.condition} />
                </div>

                <h2 className="line-clamp-2 min-h-[2.75rem] text-base font-bold leading-snug text-[#1F2937]">
                  {item.title}
                </h2>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <PriceTag amount={item.price} size="md" />
                  <span className="inline-flex items-center gap-1 truncate text-xs text-[#6B7280]">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{item.location}</span>
                  </span>
                </div>

                <div className="mt-auto grid grid-cols-5 gap-2 pt-4">
                  <Link
                    href={`/listings/${item.id}`}
                    className={cn(
                      buttonVariants({ variant: "default" }),
                      "col-span-3 h-9 rounded-lg bg-[#0F766E] text-xs font-semibold text-white hover:bg-[#115E59]",
                    )}
                  >
                    View Details
                  </Link>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={removingId === item.id}
                    onClick={() => void handleRemove(item.id)}
                    aria-label={`Remove ${item.title} from wishlist`}
                    className="col-span-2 h-9 rounded-lg border-[#DC2626]/25 bg-white text-xs font-semibold text-[#DC2626] hover:bg-[#FEE2E2]/60"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Remove
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
