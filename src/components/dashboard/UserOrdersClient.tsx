"use client";

import { format } from "date-fns";
import { Eye, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/dashboard/DataTable";
import { ErrorState } from "@/components/shared/ErrorState";
import { PriceTag } from "@/components/shared/PriceTag";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { buttonVariants } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { api, ApiClientError } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { PaginatedResponse } from "@/types/marketplace";

interface OrderListItem {
  id: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  amount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

const ORDER_STATUS_OPTIONS = [
  { value: "all", label: "All Statuses" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
];

const PAYMENT_STATUS_OPTIONS = [
  { value: "all", label: "All Payments" },
  { value: "unpaid", label: "Unpaid" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

const PAGE_LIMIT = 10;

export function UserOrdersClient({
  detailBasePath = "/dashboard/user/orders",
}: {
  detailBasePath?: string;
}) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [data, setData] = useState<PaginatedResponse<OrderListItem> | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_LIMIT),
      });
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (paymentFilter !== "all") params.set("paymentStatus", paymentFilter);
      const result = await api.get<PaginatedResponse<OrderListItem>>(
        `/api/orders/my?${params.toString()}`,
      );
      setData(result);
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : "Could not load orders.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [page, paymentFilter, statusFilter]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(PAGE_LIMIT),
        });
        if (statusFilter !== "all") params.set("status", statusFilter);
        if (paymentFilter !== "all") params.set("paymentStatus", paymentFilter);
        const result = await api.get<PaginatedResponse<OrderListItem>>(
          `/api/orders/my?${params.toString()}`,
        );
        if (active) setData(result);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Could not load orders.",
        );
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [page, paymentFilter, statusFilter]);

  const columns: DataTableColumn<OrderListItem>[] = useMemo(
    () => [
      {
        key: "id",
        header: "Order ID",
        cell: (row) => (
          <span className="font-mono text-xs font-semibold text-[#1F2937]" title={row.id}>
            #{row.id.slice(-8).toUpperCase()}
          </span>
        ),
      },
      {
        key: "listing",
        header: "Listing",
        cell: (row) => (
          <div className="flex min-w-[200px] items-center gap-3">
            <div className="relative h-10 w-12 shrink-0 overflow-hidden rounded-md border border-[#E5E7EB] bg-[#F3F4F2]">
              <Image
                src={row.listingImage || "/file.svg"}
                alt={row.listingTitle}
                fill
                sizes="48px"
                className="object-cover"
              />
            </div>
            <span className="line-clamp-1 max-w-[260px] font-semibold text-[#1F2937]">
              {row.listingTitle}
            </span>
          </div>
        ),
      },
      {
        key: "amount",
        header: "Amount",
        cell: (row) => <PriceTag amount={row.amount} size="sm" />,
      },
      {
        key: "payment",
        header: "Payment",
        cell: (row) => <StatusBadge status={row.paymentStatus} />,
      },
      {
        key: "status",
        header: "Order Status",
        cell: (row) => <StatusBadge status={row.status} />,
      },
      {
        key: "date",
        header: "Date",
        cell: (row) => (
          <span className="whitespace-nowrap text-xs text-[#6B7280]">
            {format(new Date(row.createdAt), "MMM d, yyyy")}
          </span>
        ),
      },
      {
        key: "actions",
        header: "Action",
        headerClassName: "text-right",
        className: "text-right",
        cell: (row) => (
          <Link
            href={`${detailBasePath}/${row.id}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "h-8 rounded-lg border-[#E5E7EB] bg-white px-3 text-xs font-semibold text-[#0F766E] hover:bg-[#CCFBF1]/40",
            )}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            View Details
          </Link>
        ),
      },
    ],
    [detailBasePath],
  );

  if (error && !isLoading) {
    return (
      <ErrorState
        title="Could not load your orders"
        message={error}
        onRetry={() => void loadOrders()}
      />
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-[#6B7280]">
        Track payment status, shipping updates, and reviews across all your
        orders.
      </p>

      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(row) => row.id}
        isLoading={isLoading}
        emptyIcon={ShoppingBag}
        emptyTitle="No orders found"
        emptyDescription="Orders matching the selected filters will appear here."
        page={data?.page ?? page}
        pages={data?.pages ?? 1}
        total={data?.total}
        limit={PAGE_LIMIT}
        onPageChange={(nextPage) => setPage(nextPage)}
        filters={
          <>
            <Select
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter(value ?? "all");
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 w-40 rounded-lg border-[#E5E7EB] bg-white text-xs font-medium text-[#1F2937]">
                <SelectValue>
                  {(value: string | null) =>
                    ORDER_STATUS_OPTIONS.find((opt) => opt.value === value)
                      ?.label ?? "All Statuses"
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent align="start" alignItemWithTrigger={false}>
                {ORDER_STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={paymentFilter}
              onValueChange={(value) => {
                setPaymentFilter(value ?? "all");
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 w-40 rounded-lg border-[#E5E7EB] bg-white text-xs font-medium text-[#1F2937]">
                <SelectValue>
                  {(value: string | null) =>
                    PAYMENT_STATUS_OPTIONS.find((opt) => opt.value === value)
                      ?.label ?? "All Payments"
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent align="start" alignItemWithTrigger={false}>
                {PAYMENT_STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        }
      />
    </div>
  );
}
