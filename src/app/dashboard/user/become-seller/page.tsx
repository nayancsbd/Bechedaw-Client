import type { Metadata } from "next";
import { BecomeSellerClient } from "@/components/dashboard/BecomeSellerClient";

export const metadata: Metadata = {
  title: "Become a Seller | Bechedaw.com",
  description: "Apply to become a verified seller on Bechedaw.com.",
};

export default function BecomeSellerPage() {
  return <BecomeSellerClient />;
}
