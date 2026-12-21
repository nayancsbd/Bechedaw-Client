import type { Metadata } from "next";
import { AdminUsersClient } from "@/components/dashboard/AdminUsersClient";

export const metadata: Metadata = {
  title: "Manage Users",
  description: "Search, inspect, ban, or promote users on Bechedaw.com.",
};

export default function AdminUsersPage() {
  return <AdminUsersClient />;
}
