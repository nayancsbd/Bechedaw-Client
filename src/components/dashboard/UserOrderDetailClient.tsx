"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  MapPin,
  PackageCheck,
  RotateCcw,
  Star,
  Store,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { OrderReceiptButtonAndSheet } from "@/components/dashboard/OrderReceipt";
import { ErrorState } from "@/components/shared/ErrorState";
import { PriceTag } from "@/components/shared/PriceTag";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { api, ApiClientError } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { PaginatedResponse } from "@/types/marketplace";

interface OrderDetail {
  id: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  listingPrice: number;
  amount: number;
  status: string;
  paymentStatus: string;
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
  refundRequested: boolean;
  refundReason?: string;
  seller?: {
    id: string;
    name: string;
    businessName: string;
  } | null;
  hasReview?: boolean;
  createdAt: string;
  updatedAt: string;
}

interface MyReviewItem {
  id: string;
  orderId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

const refundSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(10, "Refund reason must be at least 10 characters")
    .max(500, "Refund reason must be at most 500 characters"),
});

const reviewSchema = z.object({
  rating: z
    .number()
    .int()
    .min(1, "Please select a rating")
    .max(5, "Rating must be between 1 and 5"),
  comment: z
    .string()
    .trim()
    .min(5, "Comment must be at least 5 characters")
    .max(1000, "Comment must be at most 1000 characters"),
});

type RefundFormValues = z.infer<typeof refundSchema>;
type ReviewFormValues = z.infer<typeof reviewSchema>;

export function UserOrderDetailClient({
  orderId,
  backHref = "/dashboard/user/orders",
}: {
  orderId: string;
  backHref?: string;
}) {
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [existingReview, setExistingReview] = useState<MyReviewItem | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isPaying, setIsPaying] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [deliverOpen, setDeliverOpen] = useState(false);
  const [isDelivering, setIsDelivering] = useState(false);
  const [refundOpen, setRefundOpen] = useState(false);
  const [isRequestingRefund, setIsRequestingRefund] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const refundForm = useForm<RefundFormValues>({
    resolver: zodResolver(refundSchema),
    defaultValues: { reason: "" },
  });

  const reviewForm = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 5, comment: "" },
  });

  const loadOrder = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.get<OrderDetail>(`/api/orders/${orderId}`);
      setOrder(data);

      if (data.hasReview) {
        try {
          const reviews = await api.get<PaginatedResponse<MyReviewItem>>(
            "/api/reviews/my?page=1&limit=50",
          );
          const match = reviews.items.find((r) => r.orderId === data.id) ?? null;
          setExistingReview(match);
        } catch {
          setExistingReview(null);
        }
      } else {
        setExistingReview(null);
      }
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Could not load order details.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await api.get<OrderDetail>(`/api/orders/${orderId}`);
        if (!active) return;
        setOrder(data);

        if (data.hasReview) {
          try {
            const reviews = await api.get<PaginatedResponse<MyReviewItem>>(
              "/api/reviews/my?page=1&limit=50",
            );
            if (!active) return;
            const match =
              reviews.items.find((r) => r.orderId === data.id) ?? null;
            setExistingReview(match);
          } catch {
            if (active) setExistingReview(null);
          }
        }
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Could not load order details.",
        );
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [orderId]);

  const handlePayNow = async () => {
    if (!order || isPaying) return;
    setIsPaying(true);
    try {
      const checkout = await api.post<{ url: string }>(
        "/api/payments/checkout",
        { orderId: order.id },
      );
      if (!checkout?.url) {
        throw new Error("Stripe checkout URL was not returned.");
      }
      window.location.assign(checkout.url);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not start payment.",
      );
      setIsPaying(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!order) return;
    setIsCancelling(true);
    try {
      const updated = await api.patch<OrderDetail>(
        `/api/orders/${order.id}/cancel`,
      );
      setOrder(updated);
      setCancelOpen(false);
      toast.success("Order cancelled.");
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not cancel this order.",
      );
    } finally {
      setIsCancelling(false);
    }
  };

  const handleMarkDelivered = async () => {
    if (!order) return;
    setIsDelivering(true);
    try {
      const updated = await api.patch<OrderDetail>(
        `/api/orders/${order.id}/deliver`,
      );
      setOrder(updated);
      setDeliverOpen(false);
      toast.success("Order marked as delivered. You can now leave a review!");
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not mark order as delivered.",
      );
    } finally {
      setIsDelivering(false);
    }
  };

  const handleRequestRefund = async (values: RefundFormValues) => {
    if (!order) return;
    setIsRequestingRefund(true);
    try {
      const updated = await api.post<OrderDetail>(
        `/api/orders/${order.id}/refund-request`,
        { reason: values.reason },
      );
      setOrder(updated);
      setRefundOpen(false);
      refundForm.reset();
      toast.success("Refund request submitted for admin review.");
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not submit refund request.",
      );
    } finally {
      setIsRequestingRefund(false);
    }
  };

  const handleSubmitReview = async (values: ReviewFormValues) => {
    if (!order) return;
    setIsSubmittingReview(true);
    try {
      const created = await api.post<MyReviewItem>("/api/reviews", {
        orderId: order.id,
        rating: values.rating,
        comment: values.comment,
      });
      setExistingReview(created);
      setOrder((prev) => (prev ? { ...prev, hasReview: true } : prev));
      setReviewOpen(false);
      reviewForm.reset({ rating: 5, comment: "" });
      toast.success("Thank you! Your review has been published.");
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not submit your review.",
      );
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-44" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Skeleton className="h-80 rounded-xl lg:col-span-7" />
          <Skeleton className="h-80 rounded-xl lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <ErrorState
        title="Could not load order details"
        message={error ?? "Order not found or you do not have access."}
        onRetry={() => void loadOrder()}
      />
    );
  }

  const canPayOrCancel =
    order.status === "pending" && order.paymentStatus === "unpaid";
  const canDeliver = order.status === "shipped";
  const canRequestRefund =
    (order.status === "confirmed" || order.status === "shipped") &&
    !order.refundRequested;
  const canReview = order.status === "delivered" && !order.hasReview;
  const sellerName =
    order.seller?.businessName || order.seller?.name || "Verified Seller";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B7280] hover:text-[#0F766E] sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Orders
          </Link>
          <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
            <h2 className="font-mono text-lg font-bold text-[#1F2937] sm:text-xl">
              Order #{order.id.slice(-8).toUpperCase()}
            </h2>
            <StatusBadge status={order.status} />
            <StatusBadge status={order.paymentStatus} />
            {order.refundRequested && order.status !== "refunded" ? (
              <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-semibold text-[#B45309]">
                Refund Requested
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-xs text-[#6B7280]">
            Placed on {format(new Date(order.createdAt), "MMM d, yyyy 'at' h:mm a")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {order.paymentStatus === "paid" ? (
            <OrderReceiptButtonAndSheet order={order} />
          ) : null}

          {canPayOrCancel ? (
            <>
              <Button
                type="button"
                disabled={isPaying}
                onClick={() => void handlePayNow()}
                className="h-9 rounded-lg bg-[#0F766E] px-4 text-xs font-semibold text-white hover:bg-[#115E59]"
              >
                {isPaying ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CreditCard className="h-4 w-4" />
                )}
                Pay Now
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCancelOpen(true)}
                className="h-9 rounded-lg border-[#DC2626]/30 bg-white px-4 text-xs font-semibold text-[#DC2626] hover:bg-[#FEE2E2]/60"
              >
                <XCircle className="h-4 w-4" />
                Cancel Order
              </Button>
            </>
          ) : null}

          {canDeliver ? (
            <Button
              type="button"
              onClick={() => setDeliverOpen(true)}
              className="h-9 rounded-lg bg-[#16A34A] px-4 text-xs font-semibold text-white hover:bg-[#15803D]"
            >
              <PackageCheck className="h-4 w-4" />
              Mark as Delivered
            </Button>
          ) : null}

          {canRequestRefund ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => setRefundOpen(true)}
              className="h-9 rounded-lg border-[#D97706]/30 bg-white px-4 text-xs font-semibold text-[#B45309] hover:bg-[#FEF3C7]/60"
            >
              <RotateCcw className="h-4 w-4" />
              Request Refund
            </Button>
          ) : null}

          {canReview ? (
            <Button
              type="button"
              onClick={() => setReviewOpen(true)}
              className="h-9 rounded-lg bg-[#F59E0B] px-4 text-xs font-bold text-[#1F2937] hover:bg-[#D97706]"
            >
              <Star className="h-4 w-4" />
              Leave a Review
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Card className="rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold text-[#1F2937]">
                Item Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col gap-4 sm:flex-row">
                <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#F3F4F2]">
                  <Image
                    src={order.listingImage || "/file.svg"}
                    alt={order.listingTitle}
                    fill
                    sizes="128px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                  <h3 className="text-base font-bold text-[#1F2937]">
                    {order.listingTitle}
                  </h3>
                  <PriceTag amount={order.amount} size="md" />
                  <div>
                    <Link
                      href={`/listings/${order.listingId}`}
                      className={cn(
                        buttonVariants({ variant: "link" }),
                        "h-auto p-0 text-xs font-semibold text-[#0F766E]",
                      )}
                    >
                      View Listing Page
                    </Link>
                  </div>
                </div>
              </div>

              <Separator className="bg-[#E5E7EB]" />

              <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                <div className="space-y-1">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                    <Store className="h-3.5 w-3.5 text-[#0F766E]" />
                    Seller
                  </p>
                  <p className="font-semibold text-[#1F2937]">{sellerName}</p>
                  {order.seller?.name &&
                  order.seller.businessName &&
                  order.seller.businessName !== order.seller.name ? (
                    <p className="text-xs text-[#6B7280]">
                      {order.seller.name}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                    <MapPin className="h-3.5 w-3.5 text-[#0F766E]" />
                    Shipping Address
                  </p>
                  <p className="font-semibold text-[#1F2937]">
                    {order.shippingAddress.fullName}
                  </p>
                  <p className="text-xs text-[#6B7280]">
                    {order.shippingAddress.address}, {order.shippingAddress.city}{" "}
                    {order.shippingAddress.postalCode}
                  </p>
                  <p className="text-xs text-[#6B7280]">
                    Phone: {order.shippingAddress.phone}
                  </p>
                </div>
              </div>

              {order.refundRequested && order.refundReason ? (
                <>
                  <Separator className="bg-[#E5E7EB]" />
                  <div className="rounded-lg border border-[#F59E0B]/30 bg-[#FEF3C7]/40 p-3.5 text-xs text-[#92400E]">
                    <p className="font-bold">Refund Reason</p>
                    <p className="mt-1">{order.refundReason}</p>
                  </div>
                </>
              ) : null}
            </CardContent>
          </Card>

          {existingReview ? (
            <Card className="rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base font-bold text-[#1F2937]">
                  <Star className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" />
                  Your Review
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={cn(
                          "h-4 w-4",
                          star <= existingReview.rating
                            ? "fill-[#F59E0B] text-[#F59E0B]"
                            : "fill-transparent text-[#D1D5DB]",
                        )}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-[#6B7280]">
                    {format(new Date(existingReview.createdAt), "MMM d, yyyy")}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[#374151]">
                  {existingReview.comment}
                </p>
              </CardContent>
            </Card>
          ) : null}
        </div>

        <Card className="rounded-xl border border-[#E5E7EB] bg-white shadow-sm lg:col-span-5">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-bold text-[#1F2937]">
              <Clock className="h-4 w-4 text-[#0F766E]" />
              Order Timeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="relative space-y-5 border-l-2 border-[#CCFBF1] pl-5">
              {(order.statusHistory ?? []).map((entry, idx) => (
                <li key={`${entry.status}-${idx}`} className="relative">
                  <span className="absolute -left-[27px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#0F766E] text-white">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={entry.status} />
                      <span className="text-xs text-[#6B7280]">
                        {format(new Date(entry.at), "MMM d, yyyy 'at' h:mm a")}
                      </span>
                    </div>
                    {entry.note ? (
                      <p className="text-xs text-[#6B7280]">{entry.note}</p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancel this order?"
        description="Are you sure you want to cancel this unpaid order? You can always place a new order if the item is still available."
        confirmLabel="Cancel Order"
        variant="danger"
        isLoading={isCancelling}
        onConfirm={handleCancelOrder}
      />

      <ConfirmDialog
        open={deliverOpen}
        onOpenChange={setDeliverOpen}
        title="Confirm delivery?"
        description="Confirm that you have received this item in good condition. Once marked delivered, you can leave a review for the seller."
        confirmLabel="Mark as Delivered"
        isLoading={isDelivering}
        onConfirm={handleMarkDelivered}
      />

      <Dialog open={refundOpen} onOpenChange={setRefundOpen}>
        <DialogContent className="rounded-xl border border-[#E5E7EB] bg-white p-6 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-[#1F2937]">
              Request a Refund
            </DialogTitle>
            <DialogDescription className="text-sm text-[#6B7280]">
              Explain why you are requesting a refund. Our admin team will
              review your request promptly.
            </DialogDescription>
          </DialogHeader>
          <Form {...refundForm}>
            <form
              onSubmit={refundForm.handleSubmit(handleRequestRefund)}
              className="mt-4 space-y-4"
              noValidate
            >
              <FormField
                control={refundForm.control}
                name="reason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-semibold text-[#1F2937]">
                      Reason
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        rows={4}
                        placeholder="Describe the issue with your order (at least 10 characters)..."
                        className="rounded-lg border-[#E5E7EB] bg-white"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter className="-mx-6 -mb-6 mt-2 border-t border-[#E5E7EB] bg-[#FAFAF7] p-4">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isRequestingRefund}
                  onClick={() => setRefundOpen(false)}
                  className="h-9 rounded-lg border-[#E5E7EB] bg-white"
                >
                  Close
                </Button>
                <Button
                  type="submit"
                  disabled={isRequestingRefund}
                  className="h-9 rounded-lg bg-[#D97706] text-white hover:bg-[#B45309]"
                >
                  {isRequestingRefund ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : null}
                  Submit Request
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent className="rounded-xl border border-[#E5E7EB] bg-white p-6 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-[#1F2937]">
              Leave a Review
            </DialogTitle>
            <DialogDescription className="text-sm text-[#6B7280]">
              Share your experience buying &quot;{order.listingTitle}&quot;. You
              can submit one review per delivered order.
            </DialogDescription>
          </DialogHeader>
          <Form {...reviewForm}>
            <form
              onSubmit={reviewForm.handleSubmit(handleSubmitReview)}
              className="mt-4 space-y-4"
              noValidate
            >
              <FormField
                control={reviewForm.control}
                name="rating"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-semibold text-[#1F2937]">
                      Rating
                    </FormLabel>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => field.onChange(star)}
                          aria-label={`Rate ${star} stars`}
                          className="rounded p-0.5 transition-transform hover:scale-110"
                        >
                          <Star
                            className={cn(
                              "h-7 w-7",
                              star <= field.value
                                ? "fill-[#F59E0B] text-[#F59E0B]"
                                : "fill-transparent text-[#D1D5DB]",
                            )}
                          />
                        </button>
                      ))}
                      <span className="ml-2 text-sm font-semibold text-[#1F2937]">
                        {field.value} / 5
                      </span>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={reviewForm.control}
                name="comment"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-semibold text-[#1F2937]">
                      Comment
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        rows={4}
                        placeholder="How was the item condition, packaging, and seller communication?"
                        className="rounded-lg border-[#E5E7EB] bg-white"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter className="-mx-6 -mb-6 mt-2 border-t border-[#E5E7EB] bg-[#FAFAF7] p-4">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSubmittingReview}
                  onClick={() => setReviewOpen(false)}
                  className="h-9 rounded-lg border-[#E5E7EB] bg-white"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmittingReview}
                  className="h-9 rounded-lg bg-[#0F766E] text-white hover:bg-[#115E59]"
                >
                  {isSubmittingReview ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : null}
                  Submit Review
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
