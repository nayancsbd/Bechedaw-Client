import type { Metadata } from "next";
import { AdminOverviewClient } from "@/components/dashboard/AdminOverviewClient";

export const metadata: Metadata = {
  title: "Admin Analytics | Bechedaw.com",
  description: "Platform-wide users, listings, orders, and revenue metrics.",
};

export default function AdminDashboardPage() {
  return <AdminOverviewClient />;
}
