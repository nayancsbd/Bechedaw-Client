"use client";

import { format } from "date-fns";
import { Wallet } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/dashboard/DataTable";
import { ErrorState } from "@/components/shared/ErrorState";
import { PriceTag } from "@/components/shared/PriceTag";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { api, ApiClientError } from "@/lib/api";
import type { PaginatedResponse } from "@/types/marketplace";

interface SellerPaymentItem {
  id: string;
  orderId: string;
  transactionId: string;
  amount: number;
  method: string;
  status: string;
  createdAt: string;
  order?: {
    listingId: string;
    listingTitle: string;
    listingImage: string;
    status: string;
    paymentStatus: string;
  } | null;
}

const STATUS_OPTIONS = [
  { value: "all", label: "All Statuses" },
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

const PAGE_LIMIT = 10;

export function SellerPaymentsClient() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [data, setData] =
    useState<PaginatedResponse<SellerPaymentItem> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPayments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_LIMIT),
      });
      if (statusFilter !== "all") params.set("status", statusFilter);
      const result = await api.get<PaginatedResponse<SellerPaymentItem>>(
        `/api/seller/payments?${params.toString()}`,
      );
      setData(result);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Could not load payment history.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [page, statusFilter]);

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
        const result = await api.get<PaginatedResponse<SellerPaymentItem>>(
          `/api/seller/payments?${params.toString()}`,
        );
        if (active) setData(result);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Could not load payment history.",
        );
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [page, statusFilter]);

  const columns: DataTableColumn<SellerPaymentItem>[] = useMemo(
    () => [
      {
        key: "transactionId",
        header: "Transaction ID",
        cell: (row) => (
          <span className="font-mono text-xs font-semibold text-[#1F2937]">
            {row.transactionId}
          </span>
        ),
      },
      {
        key: "listing",
        header: "Order & Listing",
        cell: (row) => (
          <div className="flex min-w-[210px] items-center gap-3">
            {row.order?.listingImage ? (
              <div className="relative h-10 w-12 shrink-0 overflow-hidden rounded-md border border-[#E5E7EB] bg-[#F3F4F2]">
                <Image
                  src={row.order.listingImage}
                  alt={row.order.listingTitle}
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </div>
            ) : null}
            <div className="min-w-0">
              <p className="line-clamp-1 max-w-[240px] font-semibold text-[#1F2937]">
                {row.order?.listingTitle ?? "Order Item"}
              </p>
              <p className="font-mono text-[11px] text-[#6B7280]">
                Order #{row.orderId.slice(-8).toUpperCase()}
              </p>
            </div>
          </div>
        ),
      },
      {
        key: "amount",
        header: "Amount",
        cell: (row) => <PriceTag amount={row.amount} size="sm" />,
      },
      {
        key: "method",
        header: "Method",
        cell: (row) => (
          <span className="text-xs font-medium uppercase text-[#4B5563]">
            {row.method}
          </span>
        ),
      },
      {
        key: "status",
        header: "Payment Status",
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
    ],
    [],
  );

  if (error && !isLoading) {
    return (
      <ErrorState
        title="Could not load payment history"
        message={error}
        onRetry={() => void loadPayments()}
      />
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-[#6B7280]">
        Track Stripe payment records, transaction IDs, and refunds across all
        orders received.
      </p>

      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(row) => row.id}
        isLoading={isLoading}
        emptyIcon={Wallet}
        emptyTitle="No payment records yet"
        emptyDescription="Payments received from buyer orders will appear here."
        page={data?.page ?? page}
        pages={data?.pages ?? 1}
        total={data?.total}
        limit={PAGE_LIMIT}
        onPageChange={(nextPage) => setPage(nextPage)}
        filters={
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
                  STATUS_OPTIONS.find((opt) => opt.value === value)?.label ??
                  "All Statuses"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent align="start" alignItemWithTrigger={false}>
              {STATUS_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />
    </div>
  );
}
