"use client";

import {
  AlertCircle,
  ArrowRight,
  ListChecks,
  Package,
  Store,
  Users,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  MarketBarChart,
  MarketLineChart,
  MarketPieChart,
} from "@/components/dashboard/DashboardCharts";
import { ErrorState } from "@/components/shared/ErrorState";
import { StatCard } from "@/components/shared/StatCard";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api, ApiClientError } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import { cn } from "@/lib/utils";

interface MonthlyPoint {
  month: string;
  value: number;
}

interface AdminAnalyticsData {
  totalUsers: number;
  sellers: {
    pending: number;
    approved: number;
    rejected: number;
  };
  listingsByStatus: {
    active: number;
    pending: number;
    sold: number;
    rejected: number;
    total: number;
  };
  totalOrders: number;
  totalRevenue: number;
  monthlyListingTrend: MonthlyPoint[];
  monthlyOrderTrend: MonthlyPoint[];
  monthlyRevenue: MonthlyPoint[];
  topCategories: Array<{
    categoryId: string;
    name: string;
    count: number;
  }>;
  pendingSellerApplications: number;
  monthlySellerAppTrend: Array<{
    month: string;
    approved: number;
    rejected: number;
  }>;
}

export function AdminOverviewClient() {
  const [data, setData] = useState<AdminAnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await api.get<AdminAnalyticsData>("/api/admin/analytics");
      setData(result);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Could not load admin analytics.",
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
        const result = await api.get<AdminAnalyticsData>(
          "/api/admin/analytics",
        );
        if (active) setData(result);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Could not load admin analytics.",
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, idx) => (
            <Skeleton key={idx} className="h-28 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <ErrorState
        title="Could not load admin analytics"
        message={error ?? "Unable to fetch marketplace metrics right now."}
        onRetry={() => void loadAnalytics()}
      />
    );
  }

  const orderMap = new Map(
    data.monthlyOrderTrend.map((pt) => [pt.month, pt.value]),
  );

  const combinedTrendsData = data.monthlyListingTrend.map((pt) => ({
    month: pt.month.slice(2),
    listings: pt.value,
    orders: orderMap.get(pt.month) ?? 0,
  }));

  const revenueData = data.monthlyRevenue.map((pt) => ({
    month: pt.month.slice(2),
    revenue: pt.value,
  }));

  const topCategoryPieData = data.topCategories.map((cat) => ({
    name: cat.name,
    value: cat.count,
  }));

  const listingStatusPieData = [
    { name: "Active", value: data.listingsByStatus.active, color: "#0F766E" },
    { name: "Pending", value: data.listingsByStatus.pending, color: "#F59E0B" },
    { name: "Sold", value: data.listingsByStatus.sold, color: "#2563EB" },
    {
      name: "Rejected",
      value: data.listingsByStatus.rejected,
      color: "#DC2626",
    },
  ];

  const sellerAppTrendData = data.monthlySellerAppTrend.map((pt) => ({
    month: pt.month.slice(2),
    approved: pt.approved,
    rejected: pt.rejected,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#6B7280]">
          Live marketplace overview across users, sellers, listings, orders, and
          Stripe revenue.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard/admin/listings"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-9 rounded-lg border-[#E5E7EB] bg-white px-4 text-xs font-semibold text-[#1F2937]",
            )}
          >
            Moderate Listings
          </Link>
          <Link
            href="/dashboard/admin/orders"
            className={cn(
              buttonVariants({ variant: "default" }),
              "h-9 rounded-lg bg-[#0F766E] px-4 text-xs font-semibold text-white hover:bg-[#115E59]",
            )}
          >
            Manage Orders
          </Link>
        </div>
      </div>

      {data.pendingSellerApplications > 0 ? (
        <div className="flex flex-col gap-3 rounded-xl border border-[#F59E0B]/35 bg-[#FFFBEB] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
            <div>
              <p className="text-sm font-bold text-[#92400E]">
                {data.pendingSellerApplications} pending seller{" "}
                {data.pendingSellerApplications === 1
                  ? "application"
                  : "applications"}{" "}
                awaiting review
              </p>
              <p className="text-xs text-[#B45309]">
                Approve or reject applicants so verified sellers can start
                listing items.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/admin/sellers"
            className={cn(
              buttonVariants({ variant: "default", size: "sm" }),
              "h-9 shrink-0 rounded-lg bg-[#F59E0B] px-4 text-xs font-bold text-[#1F2937] hover:bg-[#D97706]",
            )}
          >
            Review Applications
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard
          label="Total Users"
          value={data.totalUsers}
          subtext="All registered accounts"
          icon={Users}
          tone="info"
        />
        <StatCard
          label="Sellers"
          value={data.sellers.approved + data.sellers.pending}
          subtext={`${data.sellers.approved} approved · ${data.sellers.pending} pending`}
          icon={Store}
          tone="accent"
        />
        <StatCard
          label="Listings"
          value={data.listingsByStatus.total}
          subtext={`${data.listingsByStatus.active} active · ${data.listingsByStatus.pending} pending · ${data.listingsByStatus.sold} sold`}
          icon={ListChecks}
          tone="primary"
        />
        <StatCard
          label="Total Orders"
          value={data.totalOrders}
          subtext="All marketplace orders"
          icon={Package}
          tone="info"
        />
        <StatCard
          label="Total Revenue"
          value={formatBDT(data.totalRevenue)}
          subtext="Paid, non-refunded"
          icon={Wallet}
          tone="success"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <MarketLineChart
          title="Listing & Order Trends"
          subtitle="Monthly activity over the last 12 months"
          data={combinedTrendsData}
          xKey="month"
          series={[
            { dataKey: "listings", name: "Listings", color: "#0F766E" },
            { dataKey: "orders", name: "Orders", color: "#F59E0B" },
          ]}
        />

        <MarketBarChart
          title="Monthly Revenue"
          subtitle="Paid, non-refunded orders (BDT)"
          data={revenueData}
          xKey="month"
          bars={[{ dataKey: "revenue", name: "Revenue", color: "#0F766E" }]}
          valueFormatter={(value) => formatBDT(value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <MarketPieChart
          title="Top Categories"
          subtitle="Listings by category"
          data={topCategoryPieData}
        />

        <MarketPieChart
          title="Listings by Status"
          subtitle="Active, pending, sold, and rejected"
          data={listingStatusPieData}
        />

        <MarketBarChart
          title="Seller Application Trend"
          subtitle={`${data.pendingSellerApplications} currently pending`}
          data={sellerAppTrendData}
          xKey="month"
          bars={[
            { dataKey: "approved", name: "Approved", color: "#16A34A" },
            { dataKey: "rejected", name: "Rejected", color: "#DC2626" },
          ]}
        />
      </div>
    </div>
  );
}
