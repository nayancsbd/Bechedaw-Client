import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutCancelClient } from "@/components/checkout/CheckoutCancelClient";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Payment Cancelled | Bechedaw.com",
  description: "Your Stripe checkout was cancelled. You can retry anytime.",
};

export default function CheckoutCancelPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <Skeleton className="mx-auto h-72 max-w-xl rounded-xl" />
        }
      >
        <CheckoutCancelClient />
      </Suspense>
    </div>
  );
}
