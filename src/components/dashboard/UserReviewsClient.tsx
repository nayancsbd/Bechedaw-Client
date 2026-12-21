"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import {
  Loader2,
  MessageSquarePlus,
  Star,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { api, ApiClientError } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { PaginatedResponse } from "@/types/marketplace";

interface MyReviewItem {
  id: string;
  orderId: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  sellerId: string;
  sellerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface DeliveredOrderItem {
  id: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  hasReview?: boolean;
  seller?: {
    name: string;
    businessName: string;
  } | null;
}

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

type ReviewFormValues = z.infer<typeof reviewSchema>;

const PAGE_LIMIT = 10;

function StarDisplay({ rating }: { rating: number }) {
  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            "h-4 w-4",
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

export function UserReviewsClient() {
  const [page, setPage] = useState(1);
  const [reviewsData, setReviewsData] =
    useState<PaginatedResponse<MyReviewItem> | null>(null);
  const [pendingOrders, setPendingOrders] = useState<DeliveredOrderItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedOrder, setSelectedOrder] = useState<DeliveredOrderItem | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 5, comment: "" },
  });

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [reviewsRes, ordersRes] = await Promise.all([
        api.get<PaginatedResponse<MyReviewItem>>(
          `/api/reviews/my?page=${page}&limit=${PAGE_LIMIT}`,
        ),
        api.get<PaginatedResponse<DeliveredOrderItem>>(
          "/api/orders/my?status=delivered&limit=50",
        ),
      ]);
      setReviewsData(reviewsRes);
      setPendingOrders(
        (ordersRes.items ?? []).filter((order) => !order.hasReview),
      );
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Could not load your reviews.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [page]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [reviewsRes, ordersRes] = await Promise.all([
          api.get<PaginatedResponse<MyReviewItem>>(
            `/api/reviews/my?page=${page}&limit=${PAGE_LIMIT}`,
          ),
          api.get<PaginatedResponse<DeliveredOrderItem>>(
            "/api/orders/my?status=delivered&limit=50",
          ),
        ]);
        if (!active) return;
        setReviewsData(reviewsRes);
        setPendingOrders(
          (ordersRes.items ?? []).filter((order) => !order.hasReview),
        );
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Could not load your reviews.",
        );
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [page]);

  const handleOpenReviewDialog = (order: DeliveredOrderItem) => {
    form.reset({ rating: 5, comment: "" });
    setSelectedOrder(order);
  };

  const handleSubmitReview = async (values: ReviewFormValues) => {
    if (!selectedOrder || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await api.post("/api/reviews", {
        orderId: selectedOrder.id,
        rating: values.rating,
        comment: values.comment,
      });
      toast.success("Review submitted! Thank you for sharing your feedback.");
      setSelectedOrder(null);
      form.reset({ rating: 5, comment: "" });
      await loadAll();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not submit your review.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 rounded-xl" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-40 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Could not load reviews"
        message={error}
        onRetry={() => void loadAll()}
      />
    );
  }

  const reviews = reviewsData?.items ?? [];
  const pages = reviewsData?.pages ?? 1;

  return (
    <div className="space-y-6">
      <p className="text-sm text-[#6B7280]">
        View your submitted reviews and rate delivered orders you haven&apos;t
        reviewed yet.
      </p>

      {pendingOrders.length > 0 ? (
        <Card className="rounded-xl border border-[#F59E0B]/30 bg-[#FFFBEB] shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-bold text-[#92400E]">
              <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
              Ready to Review ({pendingOrders.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {pendingOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center gap-3 rounded-lg border border-[#F59E0B]/25 bg-white p-3"
              >
                <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-md border border-[#E5E7EB] bg-[#F3F4F2]">
                  <Image
                    src={order.listingImage || "/file.svg"}
                    alt={order.listingTitle}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#1F2937]">
                    {order.listingTitle}
                  </p>
                  <p className="truncate text-xs text-[#6B7280]">
                    Seller: {order.seller?.businessName || order.seller?.name || "Seller"}
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => handleOpenReviewDialog(order)}
                  className="h-8 shrink-0 rounded-lg bg-[#F59E0B] px-3 text-xs font-bold text-[#1F2937] hover:bg-[#D97706]"
                >
                  Review
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No reviews submitted yet"
          description="After receiving a delivered order, you can submit one verified review to help future buyers."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reviews.map((review) => (
            <Card
              key={review.id}
              className="rounded-xl border border-[#E5E7EB] bg-white shadow-sm"
            >
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#F3F4F2]">
                    <Image
                      src={review.listingImage || "/file.svg"}
                      alt={review.listingTitle}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/dashboard/user/orders/${review.orderId}`}
                      className="line-clamp-1 text-sm font-bold text-[#1F2937] hover:text-[#0F766E]"
                    >
                      {review.listingTitle}
                    </Link>
                    <p className="text-xs text-[#6B7280]">
                      Seller: {review.sellerName}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <StarDisplay rating={review.rating} />
                      <span className="text-xs text-[#6B7280]">
                        {format(new Date(review.createdAt), "MMM d, yyyy")}
                      </span>
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#374151]">
                  {review.comment}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {pages > 1 ? (
        <div className="flex justify-center">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href={`?page=${Math.max(1, page - 1)}`}
                  onClick={(e) => {
                    e.preventDefault();
                    if (page > 1) setPage((prev) => prev - 1);
                  }}
                  aria-disabled={page <= 1}
                  className={
                    page <= 1
                      ? "pointer-events-none opacity-40"
                      : "cursor-pointer rounded-lg"
                  }
                />
              </PaginationItem>
              <PaginationItem>
                <span className="px-3 text-xs font-medium text-[#6B7280]">
                  Page {page} of {pages}
                </span>
              </PaginationItem>
              <PaginationItem>
                <PaginationNext
                  href={`?page=${Math.min(pages, page + 1)}`}
                  onClick={(e) => {
                    e.preventDefault();
                    if (page < pages) setPage((prev) => prev + 1);
                  }}
                  aria-disabled={page >= pages}
                  className={
                    page >= pages
                      ? "pointer-events-none opacity-40"
                      : "cursor-pointer rounded-lg"
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      ) : null}

      <Dialog
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => {
          if (!open && !isSubmitting) setSelectedOrder(null);
        }}
      >
        <DialogContent className="rounded-xl border border-[#E5E7EB] bg-white p-6 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-[#1F2937]">
              Write a Review
            </DialogTitle>
            <DialogDescription className="text-sm text-[#6B7280]">
              {selectedOrder
                ? `Rate your purchase of "${selectedOrder.listingTitle}". Each delivered order can only be reviewed once.`
                : ""}
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleSubmitReview)}
              className="mt-4 space-y-4"
              noValidate
            >
              <FormField
                control={form.control}
                name="rating"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-semibold text-[#1F2937]">
                      Star Rating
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
                control={form.control}
                name="comment"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-semibold text-[#1F2937]">
                      Comment
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        rows={4}
                        placeholder="Share how the item condition, delivery, and seller communication went..."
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
                  disabled={isSubmitting}
                  onClick={() => setSelectedOrder(null)}
                  className="h-9 rounded-lg border-[#E5E7EB] bg-white"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-9 rounded-lg bg-[#0F766E] text-white hover:bg-[#115E59]"
                >
                  {isSubmitting ? (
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
