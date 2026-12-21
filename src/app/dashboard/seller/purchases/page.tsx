import type { Metadata } from "next";
import { UserOrdersClient } from "@/components/dashboard/UserOrdersClient";

export const metadata: Metadata = {
  title: "My Purchases | Bechedaw.com",
  description: "Track items you purchased as a buyer on Bechedaw.com.",
};

export default function SellerPurchasesPage() {
  return <UserOrdersClient detailBasePath="/dashboard/seller/purchases" />;
}
