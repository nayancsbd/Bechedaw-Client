import type { Metadata } from "next";
import { SellerListingFormClient } from "@/components/dashboard/SellerListingFormClient";

export const metadata: Metadata = {
  title: "Create Listing | Bechedaw.com",
  description: "Submit a new pre-owned listing for admin approval.",
};

export default function CreateSellerListingPage() {
  return <SellerListingFormClient />;
}
