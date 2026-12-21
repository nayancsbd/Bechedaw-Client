"use client";

import { format } from "date-fns";
import { MapPin, Store, Truck } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/dashboard/DataTable";
import { ErrorState } from "@/components/shared/ErrorState";
import { PriceTag } from "@/components/shared/PriceTag";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { api, ApiClientError } from "@/lib/api";
import type { PaginatedResponse } from "@/types/marketplace";

interface SellerSaleItem {
  id: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  amount: number;
  status: string;
  paymentStatus: string;
  refundRequested?: boolean;
  refundReason?: string;
  shippingAddress: {
    fullName: string;
    phone: string;
    address: string;
    city: string;
    postalCode: string;
  };
  buyer?: {
    id: string;
    name: string;
    email: string;
  } | null;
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

export function SellerSalesClient() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [data, setData] = useState<PaginatedResponse<SellerSaleItem> | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [addressOrder, setAddressOrder] = useState<SellerSaleItem | null>(null);
  const [shipTarget, setShipTarget] = useState<SellerSaleItem | null>(null);
  const [isShipping, setIsShipping] = useState(false);

  const loadSales = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_LIMIT),
      });
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (paymentFilter !== "all") params.set("paymentStatus", paymentFilter);
      const result = await api.get<PaginatedResponse<SellerSaleItem>>(
        `/api/seller/orders?${params.toString()}`,
      );
      setData(result);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Could not load your sales.",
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
        const result = await api.get<PaginatedResponse<SellerSaleItem>>(
          `/api/seller/orders?${params.toString()}`,
        );
        if (active) setData(result);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Could not load your sales.",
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

  const handleConfirmShip = async () => {
    if (!shipTarget || isShipping) return;
    setIsShipping(true);
    try {
      await api.patch(`/api/orders/${shipTarget.id}/ship`);
      toast.success("Order marked as shipped. The buyer has been notified!");
      setShipTarget(null);
      await loadSales();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not mark order as shipped.",
      );
    } finally {
      setIsShipping(false);
    }
  };

  const columns: DataTableColumn<SellerSaleItem>[] = useMemo(
    () => [
      {
        key: "order",
        header: "Order & Item",
        cell: (row) => (
          <div className="flex min-w-[220px] items-center gap-3">
            <div className="relative h-10 w-12 shrink-0 overflow-hidden rounded-md border border-[#E5E7EB] bg-[#F3F4F2]">
              <Image
                src={row.listingImage || "/file.svg"}
                alt={row.listingTitle}
                fill
                sizes="48px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="line-clamp-1 max-w-[240px] font-semibold text-[#1F2937]">
                {row.listingTitle}
              </p>
              <p className="font-mono text-[11px] text-[#6B7280]">
                #{row.id.slice(-8).toUpperCase()} ·{" "}
                {format(new Date(row.createdAt), "MMM d, yyyy")}
              </p>
            </div>
          </div>
        ),
      },
      {
        key: "buyer",
        header: "Buyer",
        cell: (row) => (
          <div className="min-w-[140px]">
            <p className="text-sm font-semibold text-[#1F2937]">
              {row.buyer?.name ?? row.shippingAddress.fullName}
            </p>
            {row.buyer?.email ? (
              <p className="truncate text-xs text-[#6B7280]">
                {row.buyer.email}
              </p>
            ) : null}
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
        cell: (row) => (
          <div className="flex flex-col items-start gap-1">
            <StatusBadge status={row.status} />
            {row.refundRequested && row.status !== "refunded" ? (
              <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-semibold text-[#B45309]">
                Refund Requested
              </span>
            ) : null}
          </div>
        ),
      },
      {
        key: "actions",
        header: "Actions",
        headerClassName: "text-right",
        className: "text-right",
        cell: (row) => (
          <div className="flex items-center justify-end gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setAddressOrder(row)}
              className="h-8 rounded-lg border-[#E5E7EB] bg-white px-2.5 text-xs font-semibold text-[#1F2937] hover:bg-[#F3F4F2]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#0F766E]" />
              Shipping
            </Button>

            {row.status === "confirmed" ? (
              <Button
                type="button"
                size="sm"
                onClick={() => setShipTarget(row)}
                className="h-8 rounded-lg bg-[#0F766E] px-2.5 text-xs font-semibold text-white hover:bg-[#115E59]"
              >
                <Truck className="h-3.5 w-3.5" />
                Mark as Shipped
              </Button>
            ) : null}
          </div>
        ),
      },
    ],
    [],
  );

  if (error && !isLoading) {
    return (
      <ErrorState
        title="Could not load your sales"
        message={error}
        onRetry={() => void loadSales()}
      />
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-[#6B7280]">
        Review incoming orders, inspect buyer shipping addresses, and dispatch
        confirmed orders.
      </p>

      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(row) => row.id}
        isLoading={isLoading}
        emptyIcon={Store}
        emptyTitle="No sales found"
        emptyDescription="Orders placed for your listings will appear here."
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

      <Dialog
        open={Boolean(addressOrder)}
        onOpenChange={(open) => {
          if (!open) setAddressOrder(null);
        }}
      >
        <DialogContent className="rounded-xl border border-[#E5E7EB] bg-white p-6 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-bold text-[#1F2937]">
              <MapPin className="h-4 w-4 text-[#0F766E]" />
              Shipping Address
            </DialogTitle>
            <DialogDescription className="text-xs text-[#6B7280]">
              {addressOrder
                ? `Order #${addressOrder.id.slice(-8).toUpperCase()} — ${addressOrder.listingTitle}`
                : ""}
            </DialogDescription>
          </DialogHeader>

          {addressOrder ? (
            <div className="mt-3 space-y-3 rounded-lg border border-[#E5E7EB] bg-[#FAFAF7] p-4 text-sm">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                  Recipient
                </span>
                <p className="font-bold text-[#1F2937]">
                  {addressOrder.shippingAddress.fullName}
                </p>
              </div>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                  Phone
                </span>
                <p className="font-medium text-[#1F2937]">
                  {addressOrder.shippingAddress.phone}
                </p>
              </div>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                  Address
                </span>
                <p className="text-[#374151]">
                  {addressOrder.shippingAddress.address}
                </p>
                <p className="text-[#374151]">
                  {addressOrder.shippingAddress.city} –{" "}
                  {addressOrder.shippingAddress.postalCode}
                </p>
              </div>
              {addressOrder.refundRequested && addressOrder.refundReason ? (
                <div className="rounded-md border border-[#F59E0B]/30 bg-[#FEF3C7]/60 p-3 text-xs text-[#92400E]">
                  <p className="font-bold">Refund Requested by Buyer</p>
                  <p className="mt-1">{addressOrder.refundReason}</p>
                </div>
              ) : null}
            </div>
          ) : null}

          <DialogFooter className="-mx-6 -mb-6 mt-2 border-t border-[#E5E7EB] bg-[#FAFAF7] p-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setAddressOrder(null)}
              className="h-9 rounded-lg border-[#E5E7EB] bg-white"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(shipTarget)}
        onOpenChange={(open) => {
          if (!open && !isShipping) setShipTarget(null);
        }}
        title="Mark order as shipped?"
        description={
          shipTarget
            ? `Confirm that you have dispatched "${shipTarget.listingTitle}" to ${shipTarget.shippingAddress.fullName}. The buyer will be notified right away.`
            : ""
        }
        confirmLabel="Mark as Shipped"
        isLoading={isShipping}
        onConfirm={handleConfirmShip}
      />
    </div>
  );
}
