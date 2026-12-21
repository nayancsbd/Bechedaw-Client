import type { Metadata } from "next";
import { AdminReviewsClient } from "@/components/dashboard/AdminReviewsClient";

export const metadata: Metadata = {
  title: "Moderate Reviews | Bechedaw.com",
  description: "Inspect and moderate buyer reviews on Bechedaw.com.",
};

export default function AdminReviewsPage() {
  return <AdminReviewsClient />;
}
