import type { Metadata } from "next";
import { AdminOrdersClient } from "@/components/dashboard/AdminOrdersClient";

export const metadata: Metadata = {
  title: "Manage Orders | Bechedaw.com",
  description: "Monitor orders and process refund requests via Stripe.",
};

export default function AdminOrdersPage() {
  return <AdminOrdersClient />;
}
