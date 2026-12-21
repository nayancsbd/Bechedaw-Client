import type { Metadata } from "next";
import { UserOverviewClient } from "@/components/dashboard/UserOverviewClient";

export const metadata: Metadata = {
  title: "Buyer Dashboard | Bechedaw.com",
  description: "Track your orders, spending, wishlist, and recent reviews.",
};

export default function UserDashboardPage() {
  return <UserOverviewClient />;
}
