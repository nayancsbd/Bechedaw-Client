"use client";

import {
  ArrowLeft,
  CreditCard,
  Loader2,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PriceTag } from "@/components/shared/PriceTag";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api, ApiClientError } from "@/lib/api";
import { cn } from "@/lib/utils";

interface OrderSummary {
  id: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  amount: number;
  status: string;
  paymentStatus: string;
}

interface CheckoutSessionResponse {
  url: string;
  sessionId: string;
  transactionId: string;
  reused: boolean;
}

export function CheckoutCancelClient() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order")?.trim() ?? "";

  const [order, setOrder] = useState<OrderSummary | null>(null);
  const [isLoadingOrder, setIsLoadingOrder] = useState(Boolean(orderId));
  const [isRetrying, setIsRetrying] = useState(false);

  useEffect(() => {
    if (!orderId) return;
    let active = true;

    const loadOrder = async () => {
      setIsLoadingOrder(true);
      try {
        const data = await api.get<OrderSummary>(`/api/orders/${orderId}`);
        if (active) setOrder(data);
      } catch {
        if (active) setOrder(null);
      } finally {
        if (active) setIsLoadingOrder(false);
      }
    };

    void loadOrder();
    return () => {
      active = false;
    };
  }, [orderId]);

  const handleRetryPayment = async () => {
    if (!orderId || isRetrying) return;
    setIsRetrying(true);

    try {
      const checkout = await api.post<CheckoutSessionResponse>(
        "/api/payments/checkout",
        { orderId },
      );
      if (!checkout?.url) {
        throw new Error("Stripe checkout URL was not returned.");
      }
      window.location.assign(checkout.url);
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Could not restart payment. Please try again.";
      toast.error(message);
      setIsRetrying(false);
    }
  };

  const canRetry =
    Boolean(orderId) &&
    (!order || (order.status === "pending" && order.paymentStatus === "unpaid"));

  return (
    <Card className="mx-auto max-w-xl rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
      <CardContent className="p-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#FEF3C7] text-[#D97706]">
          <XCircle className="h-8 w-8" aria-hidden="true" />
        </div>

        <h1 className="text-2xl font-extrabold text-[#1F2937]">
          Payment Cancelled
        </h1>
        <p className="mt-2 text-sm text-[#6B7280]">
          No charge was made. Your order is saved as unpaid so you can retry
          payment whenever you&apos;re ready.
        </p>

        {isLoadingOrder ? (
          <Skeleton className="mt-6 h-24 w-full rounded-xl" />
        ) : order ? (
          <div className="mt-6 flex items-center gap-4 rounded-xl border border-[#E5E7EB] bg-[#FAFAF7] p-4 text-left">
            <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#F3F4F2]">
              <Image
                src={order.listingImage || "/file.svg"}
                alt={order.listingTitle}
                fill
                sizes="80px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-1 text-sm font-bold text-[#1F2937]">
                {order.listingTitle}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <PriceTag amount={order.amount} size="sm" />
                <StatusBadge status={order.paymentStatus} />
              </div>
              <p className="mt-1 font-mono text-[11px] text-[#6B7280]">
                Order: {order.id}
              </p>
            </div>
          </div>
        ) : orderId ? (
          <p className="mt-5 font-mono text-xs text-[#6B7280]">
            Order ID: {orderId}
          </p>
        ) : null}

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          {canRetry ? (
            <Button
              type="button"
              disabled={isRetrying}
              onClick={() => void handleRetryPayment()}
              className="h-10 rounded-lg bg-[#0F766E] px-5 text-sm font-bold text-white hover:bg-[#115E59]"
            >
              {isRetrying ? (
                <>
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  Opening Stripe...
                </>
              ) : (
                <>
                  <CreditCard className="h-4 w-4" aria-hidden="true" />
                  Retry Payment
                </>
              )}
            </Button>
          ) : null}
          <Link
            href="/listings"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-10 rounded-lg border-[#E5E7EB] bg-white px-5 text-sm font-semibold text-[#1F2937] hover:bg-[#F3F4F2]",
            )}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Browse Listings
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
