"use client";

import { format } from "date-fns";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  Loader2,
  Package,
  RotateCcw,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/dashboard/DataTable";
import { ErrorState } from "@/components/shared/ErrorState";
import { PriceTag } from "@/components/shared/PriceTag";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { api, ApiClientError } from "@/lib/api";
import type { PaginatedResponse } from "@/types/marketplace";

interface AdminOrderRow {
  id: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  amount: number;
  status: string;
  paymentStatus: string;
  refundRequested: boolean;
  refundReason?: string;
  shippingAddress: {
    fullName: string;
    phone: string;
    address: string;
    city: string;
    postalCode: string;
  };
  statusHistory: Array<{
    status: string;
    at: string;
    note?: string;
  }>;
  buyer?: { id: string; name: string; email: string } | null;
  seller?: { id: string; name: string; businessName: string } | null;
  createdAt: string;
}

interface AdminOrderDetailResponse {
  order: AdminOrderRow;
  payments?: Array<{
    id: string;
    transactionId: string;
    amount: number;
    method: string;
    status: string;
    createdAt: string;
  }>;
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

export function AdminOrdersClient() {
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);

  const [data, setData] = useState<PaginatedResponse<AdminOrderRow> | null>(
    null,
  );
  const [refundQueue, setRefundQueue] = useState<AdminOrderRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailOrder, setDetailOrder] = useState<AdminOrderRow | null>(null);
  const [detailPayments, setDetailPayments] = useState<
    NonNullable<AdminOrderDetailResponse["payments"]>
  >([]);

  const [refundTarget, setRefundTarget] = useState<{
    order: AdminOrderRow;
    action: "approve" | "reject";
  } | null>(null);
  const [isMutating, setIsMutating] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setAppliedSearch(value.trim());
      setPage(1);
    }, 350);
  };

  const loadOrders = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_LIMIT),
      });
      if (appliedSearch) params.set("q", appliedSearch);
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (paymentFilter !== "all") params.set("paymentStatus", paymentFilter);
      if (fromDate) params.set("from", fromDate);
      if (toDate) params.set("to", toDate);

      const [ordersRes, refundRes] = await Promise.all([
        api.get<PaginatedResponse<AdminOrderRow>>(
          `/api/admin/orders?${params.toString()}`,
        ),
        api
          .get<PaginatedResponse<AdminOrderRow>>(
            "/api/admin/orders?refundRequested=true&limit=20",
          )
          .catch(() => null),
      ]);

      setData(ordersRes);
      setRefundQueue(
        (refundRes?.items ?? []).filter((o) => o.status !== "refunded"),
      );
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : "Could not load orders.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [appliedSearch, fromDate, page, paymentFilter, statusFilter, toDate]);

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
        if (appliedSearch) params.set("q", appliedSearch);
        if (statusFilter !== "all") params.set("status", statusFilter);
        if (paymentFilter !== "all") params.set("paymentStatus", paymentFilter);
        if (fromDate) params.set("from", fromDate);
        if (toDate) params.set("to", toDate);

        const [ordersRes, refundRes] = await Promise.all([
          api.get<PaginatedResponse<AdminOrderRow>>(
            `/api/admin/orders?${params.toString()}`,
          ),
          api
            .get<PaginatedResponse<AdminOrderRow>>(
              "/api/admin/orders?refundRequested=true&limit=20",
            )
            .catch(() => null),
        ]);
        if (!active) return;
        setData(ordersRes);
        setRefundQueue(
          (refundRes?.items ?? []).filter((o) => o.status !== "refunded"),
        );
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
  }, [appliedSearch, fromDate, page, paymentFilter, statusFilter, toDate]);

  const handleOpenDetail = async (row: AdminOrderRow) => {
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailOrder(null);
    setDetailPayments([]);
    try {
      const result = await api.get<AdminOrderDetailResponse | AdminOrderRow>(
        `/api/admin/orders/${row.id}`,
      );
      if ("order" in result && result.order) {
        setDetailOrder(result.order);
        setDetailPayments(result.payments ?? []);
      } else {
        setDetailOrder(result as AdminOrderRow);
      }
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not load order details.",
      );
      setDetailOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleConfirmRefundDecision = async () => {
    if (!refundTarget || isMutating) return;
    setIsMutating(true);
    try {
      if (refundTarget.action === "approve") {
        await api.patch(`/api/admin/orders/${refundTarget.order.id}/refund`, {});
        toast.success(
          "Refund approved via Stripe. Listing returned to approved.",
        );
      } else {
        await api.patch(
          `/api/admin/orders/${refundTarget.order.id}/refund-reject`,
          {},
        );
        toast.success("Refund request rejected. Buyer notified.");
      }
      setRefundTarget(null);
      await loadOrders();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not process refund decision.",
      );
    } finally {
      setIsMutating(false);
    }
  };

  const columns: DataTableColumn<AdminOrderRow>[] = useMemo(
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
              <p className="line-clamp-1 max-w-[220px] font-semibold text-[#1F2937]">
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
          <div className="min-w-[130px] text-xs">
            <p className="font-semibold text-[#1F2937]">
              {row.buyer?.name ?? "Buyer"}
            </p>
            <p className="truncate text-[#6B7280]">{row.buyer?.email ?? ""}</p>
          </div>
        ),
      },
      {
        key: "seller",
        header: "Seller",
        cell: (row) => (
          <span className="text-xs font-medium text-[#374151]">
            {row.seller?.businessName || row.seller?.name || "Seller"}
          </span>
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
        header: "Status",
        cell: (row) => (
          <div className="flex flex-col items-start gap-1">
            <StatusBadge status={row.status} />
            {row.refundRequested && row.status !== "refunded" ? (
              <Badge className="rounded-full bg-[#FEF3C7] px-2 py-0 text-[10px] font-semibold text-[#B45309] hover:bg-[#FEF3C7]">
                Refund Requested
              </Badge>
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
              onClick={() => void handleOpenDetail(row)}
              className="h-8 rounded-lg border-[#E5E7EB] bg-white px-2.5 text-xs font-semibold text-[#1F2937]"
            >
              <Eye className="h-3.5 w-3.5" />
              Details
            </Button>
            {row.refundRequested && row.status !== "refunded" ? (
              <>
                <Button
                  type="button"
                  size="sm"
                  onClick={() =>
                    setRefundTarget({ order: row, action: "approve" })
                  }
                  className="h-8 rounded-lg bg-[#0F766E] px-2.5 text-xs font-semibold text-white hover:bg-[#115E59]"
                >
                  Refund
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setRefundTarget({ order: row, action: "reject" })
                  }
                  className="h-8 rounded-lg border-[#DC2626]/30 bg-white px-2.5 text-xs font-semibold text-[#DC2626]"
                >
                  Reject
                </Button>
              </>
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
        title="Could not load orders"
        message={error}
        onRetry={() => void loadOrders()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-[#6B7280]">
        Monitor all marketplace orders, inspect payment records, and process
        pending refund requests through Stripe.
      </p>

      {refundQueue.length > 0 ? (
        <Card className="rounded-xl border border-[#F59E0B]/40 bg-[#FFFBEB] shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-bold text-[#92400E]">
              <AlertCircle className="h-4 w-4 text-[#D97706]" />
              Pending Refund Requests ({refundQueue.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {refundQueue.map((order) => (
              <div
                key={order.id}
                className="flex flex-col justify-between gap-3 rounded-lg border border-[#F59E0B]/30 bg-white p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1">
                  <p className="truncate text-sm font-bold text-[#1F2937]">
                    {order.listingTitle}
                  </p>
                  <p className="text-xs text-[#6B7280]">
                    #{order.id.slice(-8).toUpperCase()} ·{" "}
                    {order.buyer?.name ?? "Buyer"} ·{" "}
                    <PriceTag amount={order.amount} size="sm" />
                  </p>
                  {order.refundReason ? (
                    <p className="line-clamp-2 text-xs text-[#92400E]">
                      Reason: {order.refundReason}
                    </p>
                  ) : null}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() =>
                      setRefundTarget({ order, action: "approve" })
                    }
                    className="h-8 rounded-lg bg-[#0F766E] px-3 text-xs font-semibold text-white hover:bg-[#115E59]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Approve
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setRefundTarget({ order, action: "reject" })}
                    className="h-8 rounded-lg border-[#DC2626]/30 bg-white px-3 text-xs font-semibold text-[#DC2626]"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Reject
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(row) => row.id}
        searchValue={searchInput}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Search order ID, buyer, or seller..."
        isLoading={isLoading}
        emptyIcon={Package}
        emptyTitle="No orders found"
        emptyDescription="Try changing your search query or filters."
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
              <SelectTrigger className="h-9 w-36 rounded-lg border-[#E5E7EB] bg-white text-xs font-medium">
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
              <SelectTrigger className="h-9 w-36 rounded-lg border-[#E5E7EB] bg-white text-xs font-medium">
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

            <Input
              type="date"
              value={fromDate}
              aria-label="From date"
              onChange={(e) => {
                setFromDate(e.target.value);
                setPage(1);
              }}
              className="h-9 w-36 rounded-lg border-[#E5E7EB] bg-white text-xs"
            />
            <Input
              type="date"
              value={toDate}
              aria-label="To date"
              onChange={(e) => {
                setToDate(e.target.value);
                setPage(1);
              }}
              className="h-9 w-36 rounded-lg border-[#E5E7EB] bg-white text-xs"
            />
          </>
        }
      />

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto rounded-xl border border-[#E5E7EB] bg-white p-6 sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-[#1F2937]">
              Order Details
            </DialogTitle>
            <DialogDescription className="text-xs text-[#6B7280]">
              Full order snapshot, parties, shipping address, payments, and
              status timeline.
            </DialogDescription>
          </DialogHeader>

          {detailLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-[#0F766E]" />
            </div>
          ) : detailOrder ? (
            <div className="mt-3 space-y-5 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-[#1F2937]">
                    {detailOrder.listingTitle}
                  </p>
                  <p className="font-mono text-xs text-[#6B7280]">
                    Order #{detailOrder.id}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <PriceTag amount={detailOrder.amount} size="md" />
                  <StatusBadge status={detailOrder.paymentStatus} />
                  <StatusBadge status={detailOrder.status} />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 rounded-lg border border-[#E5E7EB] bg-[#FAFAF7] p-4 text-xs sm:grid-cols-2">
                <div>
                  <span className="font-semibold text-[#6B7280]">Buyer</span>
                  <p className="mt-0.5 font-semibold text-[#1F2937]">
                    {detailOrder.buyer?.name ?? "Buyer"}
                  </p>
                  <p className="text-[#6B7280]">
                    {detailOrder.buyer?.email ?? ""}
                  </p>
                </div>
                <div>
                  <span className="font-semibold text-[#6B7280]">Seller</span>
                  <p className="mt-0.5 font-semibold text-[#1F2937]">
                    {detailOrder.seller?.businessName ||
                      detailOrder.seller?.name ||
                      "Seller"}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <span className="font-semibold text-[#6B7280]">
                    Shipping Address
                  </span>
                  <p className="mt-0.5 text-[#1F2937]">
                    {detailOrder.shippingAddress.fullName} ·{" "}
                    {detailOrder.shippingAddress.phone}
                  </p>
                  <p className="text-[#6B7280]">
                    {detailOrder.shippingAddress.address},{" "}
                    {detailOrder.shippingAddress.city}{" "}
                    {detailOrder.shippingAddress.postalCode}
                  </p>
                </div>
              </div>

              {detailOrder.refundRequested && detailOrder.refundReason ? (
                <div className="rounded-lg border border-[#F59E0B]/35 bg-[#FEF3C7]/60 p-3 text-xs text-[#92400E]">
                  <p className="font-bold">Refund Request Reason</p>
                  <p className="mt-1">{detailOrder.refundReason}</p>
                </div>
              ) : null}

              {detailPayments.length > 0 ? (
                <>
                  <Separator className="bg-[#E5E7EB]" />
                  <div>
                    <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                      Payment Records
                    </h3>
                    <ul className="space-y-2">
                      {detailPayments.map((p) => (
                        <li
                          key={p.id}
                          className="flex items-center justify-between rounded-lg border border-[#E5E7EB] p-3 text-xs"
                        >
                          <span className="font-mono font-semibold text-[#1F2937]">
                            {p.transactionId}
                          </span>
                          <div className="flex items-center gap-2">
                            <PriceTag amount={p.amount} size="sm" />
                            <StatusBadge status={p.status} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              ) : null}

              <Separator className="bg-[#E5E7EB]" />

              <div>
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                  Status Timeline
                </h3>
                <ol className="space-y-2.5">
                  {(detailOrder.statusHistory ?? []).map((entry, idx) => (
                    <li
                      key={`${entry.status}-${idx}`}
                      className="flex items-start gap-2.5 text-xs"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge status={entry.status} />
                          <span className="text-[#6B7280]">
                            {format(
                              new Date(entry.at),
                              "MMM d, yyyy 'at' h:mm a",
                            )}
                          </span>
                        </div>
                        {entry.note ? (
                          <p className="mt-0.5 text-[#6B7280]">{entry.note}</p>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          ) : null}

          <DialogFooter className="-mx-6 -mb-6 mt-4 border-t border-[#E5E7EB] bg-[#FAFAF7] p-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDetailOpen(false)}
              className="h-9 rounded-lg border-[#E5E7EB] bg-white"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(refundTarget)}
        onOpenChange={(open) => {
          if (!open && !isMutating) setRefundTarget(null);
        }}
        title={
          refundTarget?.action === "approve"
            ? "Approve Stripe refund?"
            : "Reject refund request?"
        }
        description={
          refundTarget
            ? refundTarget.action === "approve"
              ? `Issue a refund via Stripe for "${refundTarget.order.listingTitle}" and move the listing back to approved? This action is idempotent and notifies the buyer.`
              : `Reject the refund request for "${refundTarget.order.listingTitle}"? The buyer will be notified.`
            : ""
        }
        confirmLabel={
          refundTarget?.action === "approve"
            ? "Approve Refund"
            : "Reject Request"
        }
        variant={refundTarget?.action === "reject" ? "danger" : "default"}
        isLoading={isMutating}
        onConfirm={handleConfirmRefundDecision}
      />
    </div>
  );
}
