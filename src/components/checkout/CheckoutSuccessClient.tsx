"use client";

import {
  AlertTriangle,
  CheckCircle2,
  LayoutDashboard,
  Loader2,
  Package,
  RotateCcw,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { PriceTag } from "@/components/shared/PriceTag";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api, ApiClientError } from "@/lib/api";
import { cn } from "@/lib/utils";

interface VerifiedPaymentResponse {
  status: "paid" | "refunded" | "failed" | "pending";
  alreadyProcessed?: boolean;
  reason?: string;
  orderId: string;
  payment?: {
    id: string;
    orderId: string;
    transactionId: string;
    amount: number;
    method: string;
    status: string;
    createdAt: string;
  };
}

export function CheckoutSuccessClient() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id")?.trim() ?? "";

  const [result, setResult] = useState<VerifiedPaymentResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(Boolean(sessionId));
  const startedForRef = useRef<string | null>(null);

  const verifyPayment = useCallback(async (id: string) => {
    setIsVerifying(true);
    setError(null);

    try {
      const data = await api.get<VerifiedPaymentResponse>(
        `/api/payments/verify?session_id=${encodeURIComponent(id)}`,
      );
      setResult(data);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError("We could not verify your payment right now. Please try again.");
      }
    } finally {
      setIsVerifying(false);
    }
  }, []);

  useEffect(() => {
    if (!sessionId) {
      return;
    }
    if (startedForRef.current === sessionId) {
      return;
    }
    startedForRef.current = sessionId;
    void verifyPayment(sessionId);
  }, [sessionId, verifyPayment]);

  if (!sessionId) {
    return (
      <Card className="mx-auto max-w-lg rounded-xl border border-[#DC2626]/20 bg-white shadow-sm">
        <CardContent className="p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#FEE2E2] text-[#DC2626]">
            <AlertTriangle className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold text-[#1F2937]">
            Missing Checkout Session
          </h1>
          <p className="mt-2 text-sm text-[#6B7280]">
            No Stripe session ID was found in the URL. Check your orders in the
            dashboard to see your latest payment status.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/dashboard/user"
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-10 rounded-lg bg-[#0F766E] px-5 text-sm font-semibold text-white hover:bg-[#115E59]",
              )}
            >
              Go to Dashboard
            </Link>
            <Link
              href="/listings"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-10 rounded-lg border-[#E5E7EB] bg-white px-5 text-sm font-semibold text-[#1F2937]",
              )}
            >
              Browse Listings
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isVerifying) {
    return (
      <Card className="mx-auto max-w-lg rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
        <CardContent className="p-10 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#CCFBF1] text-[#0F766E]">
            <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold text-[#1F2937]">Verifying...</h1>
          <p className="mt-2 text-sm text-[#6B7280]">
            Confirming your payment directly with Stripe. Please do not close
            this page.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (error || !result) {
    return (
      <Card className="mx-auto max-w-lg rounded-xl border border-[#DC2626]/20 bg-white shadow-sm">
        <CardContent className="p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#FEE2E2] text-[#DC2626]">
            <AlertTriangle className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold text-[#1F2937]">
            Verification Failed
          </h1>
          <p className="mt-2 text-sm text-[#6B7280]">
            {error ?? "Unable to confirm payment status."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button
              type="button"
              onClick={() => void verifyPayment(sessionId)}
              className="h-10 rounded-lg bg-[#0F766E] px-5 text-sm font-semibold text-white hover:bg-[#115E59]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Retry Verification
            </Button>
            <Link
              href="/dashboard/user"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-10 rounded-lg border-[#E5E7EB] bg-white px-5 text-sm font-semibold text-[#1F2937]",
              )}
            >
              Dashboard
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  const isPaid = result.status === "paid";
  const isRefunded = result.status === "refunded";

  return (
    <Card className="mx-auto max-w-xl rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
      <CardContent className="p-8 text-center">
        <div
          className={cn(
            "mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full",
            isPaid
              ? "bg-[#DCFCE7] text-[#16A34A]"
              : "bg-[#FEF3C7] text-[#D97706]",
          )}
        >
          {isPaid ? (
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          ) : (
            <AlertTriangle className="h-8 w-8" aria-hidden="true" />
          )}
        </div>

        <h1 className="text-2xl font-extrabold text-[#1F2937]">
          {isPaid
            ? "Payment Confirmed!"
            : isRefunded
              ? "Payment Refunded"
              : "Payment Needs Attention"}
        </h1>
        <p className="mt-2 text-sm text-[#6B7280]">
          {isPaid
            ? "Thank you for your purchase. Your order is confirmed and the seller has been notified to prepare shipment."
            : result.reason === "listing_already_sold"
              ? "Sorry, another buyer completed payment for this listing first. Your payment has been automatically refunded."
              : "Please review your order details in the dashboard for the latest status."}
        </p>

        <div className="mt-6 space-y-3 rounded-xl border border-[#E5E7EB] bg-[#FAFAF7] p-5 text-left text-sm">
          <div className="flex items-center justify-between gap-4">
            <span className="text-[#6B7280]">Order ID</span>
            <span className="font-mono text-xs font-semibold text-[#1F2937] sm:text-sm">
              {result.orderId}
            </span>
          </div>
          {result.payment?.transactionId ? (
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#6B7280]">Transaction ID</span>
              <span className="font-mono text-xs font-semibold text-[#1F2937] sm:text-sm">
                {result.payment.transactionId}
              </span>
            </div>
          ) : null}
          {result.payment?.amount !== undefined ? (
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#6B7280]">Amount</span>
              <PriceTag amount={result.payment.amount} size="sm" />
            </div>
          ) : null}
          <div className="flex items-center justify-between gap-4">
            <span className="text-[#6B7280]">Status</span>
            <StatusBadge status={result.status} />
          </div>
        </div>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href={`/dashboard/user/orders/${result.orderId}`}
            className={cn(
              buttonVariants({ variant: "default" }),
              "h-10 rounded-lg bg-[#0F766E] px-5 text-sm font-semibold text-white hover:bg-[#115E59]",
            )}
          >
            <Package className="h-4 w-4" aria-hidden="true" />
            View Order
          </Link>
          <Link
            href="/dashboard/user"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-10 rounded-lg border-[#E5E7EB] bg-white px-5 text-sm font-semibold text-[#1F2937] hover:bg-[#F3F4F2]",
            )}
          >
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
            Go to Dashboard
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
