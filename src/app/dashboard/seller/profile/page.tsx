import type { Metadata } from "next";
import { ProfileFormClient } from "@/components/dashboard/ProfileFormClient";

export const metadata: Metadata = {
  title: "Seller Profile | Bechedaw.com",
  description: "Manage your seller business profile and contact information.",
};

export default function SellerProfilePage() {
  return <ProfileFormClient showBusinessFields />;
}
