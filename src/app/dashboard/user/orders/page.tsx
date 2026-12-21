import type { Metadata } from "next";
import { UserOrdersClient } from "@/components/dashboard/UserOrdersClient";

export const metadata: Metadata = {
  title: "My Orders | Bechedaw.com",
  description: "View and manage your orders on Bechedaw.com.",
};

export default function UserOrdersPage() {
  return <UserOrdersClient />;
}
