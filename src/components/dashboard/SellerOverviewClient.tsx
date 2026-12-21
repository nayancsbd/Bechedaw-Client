"use client";

import { format } from "date-fns";
import {
  ArrowRight,
  Clock,
  ListChecks,
  PlusSquare,
  ShoppingBag,
  Wallet,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  MarketLineChart,
  MarketPieChart,
} from "@/components/dashboard/DashboardCharts";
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

interface SellerRecentOrder {
  id: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  amount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

interface MonthlyPoint {
  month: string;
  value: number;
}

interface SellerAnalyticsData {
  listingsByStatus: {
    active: number;
    pending: number;
    sold: number;
    rejected: number;
    total: number;
  };
  totalOrders: number;
  totalRevenue: number;
  pendingShipments: number;
  recentOrders: SellerRecentOrder[];
  monthlyRevenue: MonthlyPoint[];
  monthlyOrders: MonthlyPoint[];
}

export function SellerOverviewClient() {
  const [data, setData] = useState<SellerAnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await api.get<SellerAnalyticsData>(
        "/api/seller/analytics",
      );
      setData(result);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Could not load seller analytics.",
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
        const result = await api.get<SellerAnalyticsData>(
          "/api/seller/analytics",
        );
        if (active) setData(result);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Could not load seller analytics.",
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-28 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Skeleton className="h-80 rounded-xl lg:col-span-7" />
          <Skeleton className="h-80 rounded-xl lg:col-span-5" />
        </div>
        <Skeleton className="h-72 rounded-xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <ErrorState
        title="Could not load seller overview"
        message={error ?? "Unable to fetch analytics right now."}
        onRetry={() => void loadAnalytics()}
      />
    );
  }

  const { listingsByStatus } = data;
  const pieData = [
    { name: "Active", value: listingsByStatus.active, color: "#0F766E" },
    { name: "Pending", value: listingsByStatus.pending, color: "#F59E0B" },
    { name: "Sold", value: listingsByStatus.sold, color: "#2563EB" },
    { name: "Rejected", value: listingsByStatus.rejected, color: "#DC2626" },
  ];

  const revenueChartData = data.monthlyRevenue.map((pt) => ({
    month: pt.month.slice(2),
    value: pt.value,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#6B7280]">
          Track your listing performance, shipments, and revenue over the past
          12 months.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard/seller/listings"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-9 rounded-lg border-[#E5E7EB] bg-white px-4 text-xs font-semibold text-[#1F2937]",
            )}
          >
            <ListChecks className="h-4 w-4" aria-hidden="true" />
            My Listings
          </Link>
          <Link
            href="/dashboard/seller/listings/create"
            className={cn(
              buttonVariants({ variant: "default" }),
              "h-9 rounded-lg bg-[#0F766E] px-4 text-xs font-semibold text-white hover:bg-[#115E59]",
            )}
          >
            <PlusSquare className="h-4 w-4" aria-hidden="true" />
            Create Listing
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Listings"
          value={listingsByStatus.total}
          subtext={`${listingsByStatus.active} active · ${listingsByStatus.pending} pending · ${listingsByStatus.sold} sold`}
          icon={ListChecks}
          tone="primary"
        />
        <StatCard
          label="Orders Received"
          value={data.totalOrders}
          subtext="All buyer orders"
          icon={ShoppingBag}
          tone="info"
        />
        <StatCard
          label="Total Revenue"
          value={formatBDT(data.totalRevenue)}
          subtext="Paid, non-refunded sales"
          icon={Wallet}
          tone="success"
        />
        <StatCard
          label="Pending Shipments"
          value={data.pendingShipments}
          subtext="Confirmed & awaiting dispatch"
          icon={Clock}
          tone="accent"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <MarketLineChart
          title="Monthly Revenue"
          subtitle="Last 12 months (BDT)"
          data={revenueChartData}
          xKey="month"
          series={[{ dataKey: "value", name: "Revenue", color: "#0F766E" }]}
          valueFormatter={(value) => formatBDT(value)}
          className="lg:col-span-7"
        />

        <MarketPieChart
          title="Listings by Status"
          subtitle="Current catalog breakdown"
          data={pieData}
          className="lg:col-span-5"
        />
      </div>

      <Card className="rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <CardTitle className="text-base font-bold text-[#1F2937]">
            Recent Orders
          </CardTitle>
          <Link
            href="/dashboard/seller/sales"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline"
          >
            View All Sales
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </CardHeader>
        <CardContent>
          {data.recentOrders.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              title="No orders received yet"
              description="Once buyers purchase your approved listings, recent orders will appear here."
              className="border-0 bg-[#FAFAF7] py-8 shadow-none"
            />
          ) : (
            <ul className="divide-y divide-[#E5E7EB]">
              {data.recentOrders.map((order) => (
                <li
                  key={order.id}
                  className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#F3F4F2]">
                      <Image
                        src={order.listingImage || "/file.svg"}
                        alt={order.listingTitle}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#1F2937]">
                        {order.listingTitle}
                      </p>
                      <p className="text-xs text-[#6B7280]">
                        {format(new Date(order.createdAt), "MMM d, yyyy")} · #
                        {order.id.slice(-8).toUpperCase()}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5 sm:justify-end">
                    <PriceTag amount={order.amount} size="sm" />
                    <StatusBadge status={order.paymentStatus} />
                    <StatusBadge status={order.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
