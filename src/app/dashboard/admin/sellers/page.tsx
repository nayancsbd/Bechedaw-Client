import type { Metadata } from "next";
import { AdminSellersClient } from "@/components/dashboard/AdminSellersClient";

export const metadata: Metadata = {
  title: "Manage Sellers",
  description: "Review seller applications and manage approved sellers.",
};

export default function AdminSellersPage() {
  return <AdminSellersClient />;
}
