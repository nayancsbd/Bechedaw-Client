import type { Metadata } from "next";
import { SellerSalesClient } from "@/components/dashboard/SellerSalesClient";

export const metadata: Metadata = {
  title: "My Sales | Bechedaw.com",
  description: "Manage incoming buyer orders and dispatch shipments.",
};

export default function SellerSalesPage() {
  return <SellerSalesClient />;
}
