import type { Metadata } from "next";
import { SellerPaymentsClient } from "@/components/dashboard/SellerPaymentsClient";

export const metadata: Metadata = {
  title: "Payments | Bechedaw.com",
  description: "View Stripe payment history and transactions for your sales.",
};

export default function SellerPaymentsPage() {
  return <SellerPaymentsClient />;
}
