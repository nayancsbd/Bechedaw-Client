"use client";

import { format } from "date-fns";
import {
  ArrowRight,
  Heart,
  ShoppingBag,
  Star,
  Wallet,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PriceTag } from "@/components/shared/PriceTag";
import { StatCard } from "@/components/shared/StatCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api, ApiClientError } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import { cn } from "@/lib/utils";

interface RecentOrder {
  id: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  amount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

interface RecentReview {
  id: string;
  orderId: string;
  listingId: string;
  listingTitle: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface UserAnalyticsData {
  totalOrders: number;
  totalSpent: number;
  wishlistCount: number;
  recentOrders: RecentOrder[];
  recentReviews: RecentReview[];
}

function StarRow({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            "h-3.5 w-3.5",
            star <= rating
              ? "fill-[#F59E0B] text-[#F59E0B]"
              : "fill-transparent text-[#D1D5DB]",
          )}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

export function UserOverviewClient() {
  const [data, setData] = useState<UserAnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await api.get<UserAnalyticsData>("/api/user/analytics");
      setData(result);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Could not load dashboard analytics.",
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
        const result = await api.get<UserAnalyticsData>("/api/user/analytics");
        if (active) setData(result);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Could not load dashboard analytics.",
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

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-28 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <ErrorState
        title="Could not load your overview"
        message={error ?? "Unable to fetch dashboard analytics right now."}
        onRetry={() => void loadAnalytics()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Orders"
          value={data.totalOrders}
          subtext="All placed purchases"
          icon={ShoppingBag}
          tone="primary"
        />
        <StatCard
          label="Total Spent"
          value={formatBDT(data.totalSpent)}
          subtext="Paid, non-refunded orders"
          icon={Wallet}
          tone="accent"
        />
        <StatCard
          label="Wishlist Items"
          value={data.wishlistCount}
          subtext="Saved for later"
          icon={Heart}
          tone="info"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-base font-bold text-[#1F2937]">
              Recent Orders
            </CardTitle>
            <Link
              href="/dashboard/user/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent>
            {data.recentOrders.length === 0 ? (
              <EmptyState
                icon={ShoppingBag}
                title="No orders yet"
                description="Items you purchase will appear here with live order status."
                className="border-0 bg-[#FAFAF7] py-8 shadow-none"
                action={
                  <Link
                    href="/listings"
                    className={cn(
                      buttonVariants({ variant: "default" }),
                      "h-9 rounded-lg bg-[#0F766E] px-4 text-xs font-semibold text-white hover:bg-[#115E59]",
                    )}
                  >
                    Browse Listings
                  </Link>
                }
              />
            ) : (
              <ul className="divide-y divide-[#E5E7EB]">
                {data.recentOrders.map((order) => (
                  <li key={order.id} className="py-3 first:pt-0 last:pb-0">
                    <Link
                      href={`/dashboard/user/orders/${order.id}`}
                      className="group flex items-center gap-3 rounded-lg p-1 transition-colors hover:bg-[#FAFAF7]"
                    >
                      <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#F3F4F2]">
                        <Image
                          src={order.listingImage || "/file.svg"}
                          alt={order.listingTitle}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[#1F2937] group-hover:text-[#0F766E]">
                          {order.listingTitle}
                        </p>
                        <p className="text-xs text-[#6B7280]">
                          {format(new Date(order.createdAt), "MMM d, yyyy")}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <PriceTag amount={order.amount} size="sm" />
                        <StatusBadge status={order.status} />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-base font-bold text-[#1F2937]">
              Recent Reviews
            </CardTitle>
            <Link
              href="/dashboard/user/reviews"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent>
            {data.recentReviews.length === 0 ? (
              <EmptyState
                icon={Star}
                title="No reviews submitted yet"
                description="Once an order is delivered, share your feedback to help the community."
                className="border-0 bg-[#FAFAF7] py-8 shadow-none"
              />
            ) : (
              <ul className="divide-y divide-[#E5E7EB]">
                {data.recentReviews.map((review) => (
                  <li key={review.id} className="space-y-1.5 py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-[#1F2937]">
                        {review.listingTitle}
                      </p>
                      <span className="shrink-0 text-xs text-[#6B7280]">
                        {format(new Date(review.createdAt), "MMM d, yyyy")}
                      </span>
                    </div>
                    <StarRow rating={review.rating} />
                    <p className="line-clamp-2 text-xs leading-relaxed text-[#6B7280]">
                      {review.comment}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
