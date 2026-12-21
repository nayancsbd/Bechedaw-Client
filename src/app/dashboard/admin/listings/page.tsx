import type { Metadata } from "next";
import { AdminListingsClient } from "@/components/dashboard/AdminListingsClient";

export const metadata: Metadata = {
  title: "Moderate Listings",
  description: "Approve, reject, feature, or remove marketplace listings.",
};

export default function AdminListingsPage() {
  return <AdminListingsClient />;
}
