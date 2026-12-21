import type { Metadata } from "next";
import { SellerOverviewClient } from "@/components/dashboard/SellerOverviewClient";

export const metadata: Metadata = {
  title: "Seller Dashboard",
  description: "Monitor your sales, listings, shipments, and revenue.",
};

export default function SellerDashboardPage() {
  return <SellerOverviewClient />;
}
