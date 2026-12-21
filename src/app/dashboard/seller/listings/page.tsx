import type { Metadata } from "next";
import { SellerListingsClient } from "@/components/dashboard/SellerListingsClient";

export const metadata: Metadata = {
  title: "My Listings",
  description: "Manage, edit, and track your pre-owned listings.",
};

export default function SellerListingsPage() {
  return <SellerListingsClient />;
}
