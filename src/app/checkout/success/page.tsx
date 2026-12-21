import { Loader2 } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutSuccessClient } from "@/components/checkout/CheckoutSuccessClient";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Payment Status | Bechedaw.com",
  description: "Verifying your Stripe payment on Bechedaw.com.",
};

function SuccessFallback() {
  return (
    <Card className="mx-auto max-w-lg rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
      <CardContent className="p-10 text-center">
        <Loader2
          className="mx-auto mb-4 h-8 w-8 animate-spin text-[#0F766E]"
          aria-hidden="true"
        />
        <p className="text-sm font-semibold text-[#1F2937]">Verifying...</p>
      </CardContent>
    </Card>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <Suspense fallback={<SuccessFallback />}>
        <CheckoutSuccessClient />
      </Suspense>
    </div>
  );
}
